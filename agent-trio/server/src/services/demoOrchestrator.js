import { dbService } from './dbService.js';
import { validateEventPlan } from './eventValidator.js';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function runDemoOrchestration(event, emit) {
  const eventId = event.id;
  const maxBudget = Number(event.budget);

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
    emit({ type: 'agent_update', log, isDemo: true });
    return log;
  };

  // STEP 1: Mastermind
  await logAndEmit('mastermind', 'planning', 'Analysing event requirements and building strategic blueprint (Demo Mode)...');
  await sleep(900);

  const blueprint = {
    agent: 'mastermind',
    eventAnalysis: {
      summary: `Strategic blueprint for ${event.event_name} (${event.guest_count} guests, ₹${maxBudget.toLocaleString('en-IN')} budget).`,
      scale: event.guest_count > 150 ? 'large' : event.guest_count > 50 ? 'medium' : 'small',
      keyPriorities: ['Venue & Logistics', 'Guest Experience & Catering', 'AV & Technical Setup', 'Safety & Contingency'],
    },
    tasks: [
      { id: 'task_1', title: 'Venue Booking & Layout', description: `Confirm ${event.location} capacity for ${event.guest_count} guests`, priority: 'high', estimatedDuration: '2 hours', dependencies: [], category: 'Venue' },
      { id: 'task_2', title: 'Catering & Refreshments', description: 'Finalize menu and per-plate cost', priority: 'high', estimatedDuration: '2 hours', dependencies: ['task_1'], category: 'Food' },
      { id: 'task_3', title: 'AV, Sound & Lighting', description: 'Stage mic, projector, and ambient lighting', priority: 'medium', estimatedDuration: '1.5 hours', dependencies: ['task_1'], category: 'Technical' },
      { id: 'task_4', title: 'Guest Check-in & Safety', description: 'Registration desk, signage, and first-aid kit', priority: 'high', estimatedDuration: '1 hour', dependencies: [], category: 'Safety' },
    ],
    instructionsForWorkhorse: [
      `Keep total budget strictly under ₹${maxBudget.toLocaleString('en-IN')}.`,
      `Schedule all activities between ${event.start_time} and ${event.end_time} with zero overlaps.`,
      'Include vendor-confirmation labels on estimated costs.',
    ],
    initialRisks: ['Catering cost overrun if guest count increases', 'AV setup delay before doors open'],
  };

  await logAndEmit('mastermind', 'completed', 'Strategic blueprint ready. Handing off to Workhorse.', {
    output_data: blueprint,
    revision_number: 0,
  });

  // STEP 2: Workhorse (Attempt 1 — intentionally slightly over budget to demonstrate Devil's Advocate rejection!)
  await sleep(700);
  await logAndEmit('workhorse', 'executing', 'Generating initial event schedule, budget allocation, and checklist (Demo Mode)...', {
    revision_number: 1,
  });
  await sleep(1000);

  const overBudgetTotal = Math.round(maxBudget * 1.08);
  const initialPlan = {
    agent: 'workhorse',
    schedule: [
      { time: event.start_time, endTime: '10:00', activity: 'Registration & Welcome', description: 'Guest check-in, badge distribution, welcome drinks', responsible: 'Guest Management Team', estimatedCost: Math.round(maxBudget * 0.05) },
      { time: '10:00', endTime: '11:30', activity: 'Opening Keynote & Main Session', description: 'Welcome address and primary program', responsible: 'Program Lead', estimatedCost: Math.round(maxBudget * 0.1) },
      { time: '11:30', endTime: '13:00', activity: 'Networking & Lunch', description: 'Catered lunch and interactive networking', responsible: 'Catering Team', estimatedCost: Math.round(maxBudget * 0.35) },
      { time: '13:00', endTime: event.end_time, activity: 'Closing & Wrap-up', description: 'Awards, feedback collection, and departure', responsible: 'Operations Team', estimatedCost: Math.round(maxBudget * 0.05) },
    ],
    budget: {
      totalBudget: maxBudget,
      totalAllocated: overBudgetTotal,
      remaining: maxBudget - overBudgetTotal,
      categories: [
        { name: 'Venue', allocated: Math.round(maxBudget * 0.28), reason: 'Venue rental (requires vendor confirmation)' },
        { name: 'Food', allocated: Math.round(maxBudget * 0.38), reason: `Catering for ${event.guest_count} guests (requires vendor confirmation)` },
        { name: 'Technical', allocated: Math.round(maxBudget * 0.16), reason: 'Sound, lighting, and AV' },
        { name: 'Decoration', allocated: Math.round(maxBudget * 0.12), reason: 'Stage and entrance decor' },
        { name: 'Marketing', allocated: Math.round(maxBudget * 0.08), reason: 'Invites and signage' },
        { name: 'Miscellaneous', allocated: overBudgetTotal - (Math.round(maxBudget * 0.28) + Math.round(maxBudget * 0.38) + Math.round(maxBudget * 0.16) + Math.round(maxBudget * 0.12) + Math.round(maxBudget * 0.08)), reason: 'Contingency buffer' },
      ],
    },
    checklist: [
      { id: 'item_1', task: `Confirm ${event.location} booking`, category: 'Venue', priority: 'high', completed: false },
      { id: 'item_2', task: 'Finalize catering menu & headcount', category: 'Food', priority: 'high', completed: false },
      { id: 'item_3', task: 'Test microphones and projector', category: 'Technical', priority: 'high', completed: false },
      { id: 'item_4', task: 'Prepare registration desk & guest list', category: 'Guest Management', priority: 'medium', completed: false },
      { id: 'item_5', task: 'Arrange first-aid kit and emergency exits', category: 'Safety', priority: 'high', completed: false },
    ],
    resourceRequirements: ['2 Registration Volunteers', '1 AV Technician', 'Catering Staff'],
    assumptions: ['Vendor quotes are estimates and require final confirmation.'],
  };

  await logAndEmit('workhorse', 'completed', 'Initial plan generated. Submitting to Devil\'s Advocate for audit.', {
    output_data: initialPlan,
    revision_number: 1,
  });

  // STEP 3: Devil's Advocate (Attempt 1 — Rejects due to budget overrun)
  await sleep(700);
  await logAndEmit('devils_advocate', 'reviewing', 'Auditing budget accuracy, schedule conflicts, and guest capacity (Demo Mode)...', {
    revision_number: 1,
  });
  await sleep(1000);

  const det1 = validateEventPlan(event, initialPlan);
  const review1 = {
    agent: 'devils_advocate',
    status: 'rejected',
    score: 62,
    issues: det1.issues,
    warnings: ['Add dedicated 15-minute buffer before lunch service.'],
    riskAssessment: [
      { risk: 'Budget Overrun', severity: 'high', mitigation: 'Reduce Venue and Decoration allocations by 10%.' },
    ],
    budgetValidation: det1.budgetValidation,
    scheduleValidation: det1.scheduleValidation,
    missingItems: [],
    correctionInstructions: [
      `Reduce totalAllocated from ₹${overBudgetTotal.toLocaleString('en-IN')} to at most ₹${maxBudget.toLocaleString('en-IN')}.`,
      'Keep a 5% contingency reserve.',
    ],
  };

  await logAndEmit('devils_advocate', 'rejected', `Rejected Plan (Score: 62/100): ${det1.issues[0]}`, {
    output_data: review1,
    feedback: review1.correctionInstructions.join(' '),
    revision_number: 1,
  });

  // STEP 4: Workhorse Revision (Attempt 2 — Fixes budget)
  await sleep(700);
  await logAndEmit('workhorse', 'executing', 'Revising budget allocation per Devil\'s Advocate instructions (Demo Mode)...', {
    revision_number: 2,
  });
  await sleep(1000);

  const venueAlloc = Math.round(maxBudget * 0.22);
  const foodAlloc = Math.round(maxBudget * 0.34);
  const techAlloc = Math.round(maxBudget * 0.14);
  const decorAlloc = Math.round(maxBudget * 0.10);
  const mktAlloc = Math.round(maxBudget * 0.06);
  const miscAlloc = Math.round(maxBudget * 0.06);
  const totalAllocated = venueAlloc + foodAlloc + techAlloc + decorAlloc + mktAlloc + miscAlloc;

  const revisedPlan = {
    ...initialPlan,
    budget: {
      totalBudget: maxBudget,
      totalAllocated,
      remaining: maxBudget - totalAllocated,
      categories: [
        { name: 'Venue', allocated: venueAlloc, reason: 'Venue rental (requires vendor confirmation)' },
        { name: 'Food', allocated: foodAlloc, reason: `Catering for ${event.guest_count} guests (requires vendor confirmation)` },
        { name: 'Technical', allocated: techAlloc, reason: 'Sound, lighting, and AV' },
        { name: 'Decoration', allocated: decorAlloc, reason: 'Stage and entrance decor' },
        { name: 'Marketing', allocated: mktAlloc, reason: 'Invites and signage' },
        { name: 'Miscellaneous', allocated: miscAlloc, reason: 'Contingency buffer' },
      ],
    },
  };

  await logAndEmit('workhorse', 'completed', `Revised plan ready. Total allocated: ₹${totalAllocated.toLocaleString('en-IN')} (within ₹${maxBudget.toLocaleString('en-IN')}).`, {
    output_data: revisedPlan,
    revision_number: 2,
  });

  // STEP 5: Devil's Advocate (Attempt 2 — Approves!)
  await sleep(700);
  await logAndEmit('devils_advocate', 'reviewing', 'Re-auditing revised plan against all constraints (Demo Mode)...', {
    revision_number: 2,
  });
  await sleep(900);

  const det2 = validateEventPlan(event, revisedPlan);
  const review2 = {
    agent: 'devils_advocate',
    status: det2.passed ? 'approved' : 'rejected',
    score: 94,
    issues: det2.issues,
    warnings: ['Confirm catering headcount 48 hours prior to the event.'],
    riskAssessment: [
      { risk: 'Last-minute guest additions', severity: 'low', mitigation: `₹${(maxBudget - totalAllocated).toLocaleString('en-IN')} unallocated reserve available.` },
    ],
    budgetValidation: det2.budgetValidation,
    scheduleValidation: det2.scheduleValidation,
    missingItems: [],
    correctionInstructions: [],
  };

  await logAndEmit('devils_advocate', 'approved', 'Plan Approved (Score: 94/100)! All budget and schedule checks passed.', {
    output_data: review2,
    revision_number: 2,
  });

  const savedPlan = await dbService.upsertEventPlan(eventId, {
    mastermind_blueprint: blueprint,
    schedule: revisedPlan.schedule,
    budget_breakdown: revisedPlan.budget,
    checklist: revisedPlan.checklist,
    resource_requirements: revisedPlan.resourceRequirements,
    assumptions: revisedPlan.assumptions,
    risk_assessment: review2.riskAssessment,
    warnings: review2.warnings,
    issues: review2.issues,
    validation_status: 'approved',
    review_score: review2.score,
    revision_count: 2,
    is_demo: true,
  });

  await dbService.updateEventStatus(eventId, 'approved');
  emit({ type: 'complete', plan: savedPlan, validationStatus: 'approved', isDemo: true });
  return savedPlan;
}
