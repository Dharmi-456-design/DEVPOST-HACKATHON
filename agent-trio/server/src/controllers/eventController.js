import { dbService } from '../services/dbService.js';
import { orchestrateEventPlanning } from '../services/agentOrchestrator.js';
import { validateEventPlan } from '../services/eventValidator.js';

export async function createEvent(req, res, next) {
  try {
    const event = await dbService.createEvent(req.validatedEvent, req.user.id);
    res.status(201).json({ success: true, data: event });
  } catch (err) {
    next(err);
  }
}

export async function getEvents(req, res, next) {
  try {
    const events = await dbService.getEvents(req.user.id);
    res.json({ success: true, data: events, storageMode: dbService.mode });
  } catch (err) {
    next(err);
  }
}

export async function getEventById(req, res, next) {
  try {
    const event = await dbService.getEventById(req.params.id);
    if (!event || (event.user_id && event.user_id !== req.user.id)) {
      return res.status(404).json({ success: false, error: 'Event not found' });
    }
    res.json({ success: true, data: event });
  } catch (err) {
    next(err);
  }
}

export async function deleteEvent(req, res, next) {
  try {
    const event = await dbService.getEventById(req.params.id);
    if (!event || (event.user_id && event.user_id !== req.user.id)) {
      return res.status(404).json({ success: false, error: 'Event not found' });
    }
    await dbService.deleteEvent(req.params.id);
    res.json({ success: true, message: 'Event deleted' });
  } catch (err) {
    next(err);
  }
}

export async function generateEventPlan(req, res, next) {
  try {
    const event = await dbService.getEventById(req.params.id);
    if (!event || (event.user_id && event.user_id !== req.user.id)) {
      return res.status(404).json({ success: false, error: 'Event not found' });
    }

    const useDemo = Boolean(req.body?.demo || req.query?.demo === 'true' || event.is_demo);
    const wantsStream =
      req.query?.stream === 'true' ||
      (req.headers.accept && req.headers.accept.includes('text/event-stream'));

    if (wantsStream) {
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.flushHeaders?.();

      const emit = (payload) => {
        res.write(`data: ${JSON.stringify(payload)}\n\n`);
      };

      try {
        await orchestrateEventPlanning(event, { useDemo, emit });
      } catch (err) {
        emit({ type: 'error', message: err.message });
      } finally {
        res.end();
      }
      return;
    }

    const plan = await orchestrateEventPlanning(event, { useDemo });
    res.json({ success: true, data: plan });
  } catch (err) {
    next(err);
  }
}

export async function getEventPlan(req, res, next) {
  try {
    const plan = await dbService.getEventPlan(req.params.id);
    if (!plan) {
      return res.status(404).json({ success: false, error: 'Event plan not found' });
    }
    res.json({ success: true, data: plan });
  } catch (err) {
    next(err);
  }
}

export async function getEventAgents(req, res, next) {
  try {
    const logs = await dbService.getAgentLogs(req.params.id);
    res.json({ success: true, data: logs });
  } catch (err) {
    next(err);
  }
}

export async function toggleChecklistItem(req, res, next) {
  try {
    const { id, itemId } = req.params;
    const plan = await dbService.getEventPlan(id);
    if (!plan) {
      return res.status(404).json({ success: false, error: 'Event plan not found' });
    }

    const updatedChecklist = (plan.checklist || []).map((item) =>
      item.id === itemId ? { ...item, completed: !item.completed } : item
    );

    const updated = await dbService.upsertEventPlan(id, {
      ...plan,
      checklist: updatedChecklist,
    });

    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

export async function updateEventPlan(req, res, next) {
  try {
    const { id } = req.params;
    const event = await dbService.getEventById(id);
    const plan = await dbService.getEventPlan(id);
    if (!event || !plan) {
      return res.status(404).json({ success: false, error: 'Event or plan not found' });
    }

    const nextSchedule = req.body.schedule ?? plan.schedule;
    const nextBudget = req.body.budget_breakdown ?? plan.budget_breakdown;
    const nextChecklist = req.body.checklist ?? plan.checklist;

    const validation = validateEventPlan(event, {
      schedule: nextSchedule,
      budget: nextBudget,
      checklist: nextChecklist,
    });

    const updated = await dbService.upsertEventPlan(id, {
      ...plan,
      schedule: nextSchedule,
      budget_breakdown: nextBudget,
      checklist: nextChecklist,
      issues: validation.issues,
      warnings: validation.warnings,
      validation_status: validation.passed ? 'approved' : 'needs_manual_review',
    });

    res.json({ success: true, data: updated, validation });
  } catch (err) {
    next(err);
  }
}
