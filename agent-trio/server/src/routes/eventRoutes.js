import { Router } from 'express';
import {
  createEvent,
  getEvents,
  getEventById,
  deleteEvent,
  generateEventPlan,
  getEventPlan,
  getEventAgents,
  toggleChecklistItem,
  updateEventPlan,
} from '../controllers/eventController.js';
import { validateCreateEvent } from '../middleware/validateEvent.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.use(requireAuth);

router.post('/', validateCreateEvent, createEvent);
router.get('/', getEvents);
router.get('/:id', getEventById);
router.delete('/:id', deleteEvent);
router.post('/:id/generate', generateEventPlan);
router.get('/:id/plan', getEventPlan);
router.get('/:id/agents', getEventAgents);
router.patch('/:id/checklist/:itemId', toggleChecklistItem);
router.patch('/:id/plan', updateEventPlan);

export default router;
