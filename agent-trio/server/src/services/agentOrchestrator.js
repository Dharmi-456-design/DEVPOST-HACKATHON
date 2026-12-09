import { dbService } from './dbService.js';
import { validateEventPlan } from './eventValidator.js';
import { runMastermindAgent } from './agents/mastermindAgent.js';
import { runWorkhorseAgent } from './agents/workhorseAgent.js';
import { runDevilsAdvocateAgent } from './agents/devilsAdvocateAgent.js';
import { runDemoOrchestration } from './demoOrchestrator.js';
import { env } from '../config/env.js';

const MAX_REVIEW_ATTEMPTS = 3;

export async function orchestrateEventPlanning(event, { useDemo = false, emit = () => {} } = {}) {
  if (useDemo || !env.isGeminiConfigured) {
    return runDemoOrchestration(event, emit);
  }

  const eventId = event.id;
  await dbService.clearAgentLogs(eventId);
  await dbService.updateEventStatus(eventId, 'planning');

  const logAndEmit = async (agent_name, status, message, extra = {}) => {
    const log = await dbService.addAgentLog({
      event_id: eventId,
      agent_name,
      status,
      message,
      ...extra,
    });
    emit({ type: 'agent_update', log, isDemo: false });
    return log;
  };

  try {
    // STEP 1: Mastermind
    await logAndEmit('mastermind', 'planning', 'Analysing event requirements and creating strategic blueprint...');
    const blueprint = await runMastermindAgent(event);
    await logAndEmit('mastermind', 'completed', 'Strategic blueprint created. Handing off to Workhorse.', {
      output_data: blueprint,
      revision_number: 0,
    });

    let currentPlan = null;
    let currentReview = null;
    let correctionInstructions = [];
    let finalValidationStatus = 'needs_manual_review';
    let attempt = 0;

    // STEP 2 & 3: Workhorse <-> Devil's Advocate loop (max 3 attempts)
    while (attempt < MAX_REVIEW_ATTEMPTS) {
      attempt += 1;

      await logAndEmit(
        'workhorse',
        'executing',
        attempt === 1
          ? 'Generating detailed schedule, budget allocation, and checklist...'
          : `Revising event plan (Attempt ${attempt}/${MAX_REVIEW_ATTEMPTS}) based on Devil's Advocate feedback...`,
        { revision_number: attempt }
      );

      currentPlan = await runWorkhorseAgent({
        event,
        blueprint,
        correctionInstructions,
        previousPlan: currentPlan,
      });

      await logAndEmit('workhorse', 'completed', `Event plan v${attempt} generated. Submitting for audit.`, {
        output_data: currentPlan,
        revision_number: attempt,
      });

      await logAndEmit('devils_advocate', 'reviewing', `Auditing plan v${attempt} for budget accuracy, schedule conflicts, and risks...`, {
        revision_number: attempt,
      });

      const deterministic = validateEventPlan(event, currentPlan);
      currentReview = await runDevilsAdvocateAgent({
        event,
        blueprint,
        plan: currentPlan,
        deterministicValidation: deterministic,
      });

      // Deterministic validation ALWAYS overrides model-generated approval
      const isApproved = deterministic.passed && currentReview.status === 'approved';
      const combinedIssues = Array.from(new Set([...(deterministic.issues || []), ...(currentReview.issues || [])]));

      if (isApproved) {
        finalValidationStatus = 'approved';
        await logAndEmit('devils_advocate', 'approved', `Plan Approved (Score: ${currentReview.score || 90}/100)! All checks passed.`, {
          output_data: { ...currentReview, status: 'approved', issues: combinedIssues },
          revision_number: attempt,
        });
        break;
      }

      correctionInstructions =
        currentReview.correctionInstructions?.length > 0
          ? currentReview.correctionInstructions
          : combinedIssues;

      await logAndEmit(
        'devils_advocate',
        'rejected',
        `Rejected v${attempt} (Score: ${currentReview.score || 50}/100): ${combinedIssues[0] || 'Validation failed.'}`,
        {
          output_data: { ...currentReview, status: 'rejected', issues: combinedIssues },
          feedback: correctionInstructions.join(' | '),
          revision_number: attempt,
        }
      );
    }

    const savedPlan = await dbService.upsertEventPlan(eventId, {
      mastermind_blueprint: blueprint,
      schedule: currentPlan?.schedule || [],
      budget_breakdown: currentPlan?.budget || {},
      checklist: currentPlan?.checklist || [],
      resource_requirements: currentPlan?.resourceRequirements || [],
      assumptions: currentPlan?.assumptions || [],
      risk_assessment: currentReview?.riskAssessment || [],
      warnings: currentReview?.warnings || [],
      issues: currentReview?.issues || [],
      validation_status: finalValidationStatus,
      review_score: currentReview?.score || 0,
      revision_count: attempt,
      is_demo: false,
    });

    await dbService.updateEventStatus(eventId, finalValidationStatus);
    emit({ type: 'complete', plan: savedPlan, validationStatus: finalValidationStatus, isDemo: false });
    return savedPlan;
  } catch (err) {
    await dbService.updateEventStatus(eventId, 'failed');
    await logAndEmit('system', 'failed', `Orchestration error: ${err.message}`);
    emit({ type: 'error', message: err.message });
    throw err;
  }
}
