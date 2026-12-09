import { z } from 'zod';
import { parseTimeToMinutes } from '../services/eventValidator.js';

const createEventSchema = z.object({
  event_name: z.string().trim().min(2, 'Event name must be at least 2 characters').max(120),
  event_type: z.string().trim().min(2, 'Event type is required'),
  event_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Event date must be YYYY-MM-DD'),
  start_time: z.string().trim().min(3, 'Start time is required'),
  end_time: z.string().trim().min(3, 'End time is required'),
  budget: z.coerce.number().positive('Budget must be greater than 0'),
  guest_count: z.coerce.number().int().positive('Guest count must be a positive integer'),
  location: z.string().trim().min(2, 'Location is required').max(200),
  requirements: z.string().trim().max(2000).optional().default(''),
  description: z.string().trim().max(3000).optional().default(''),
  is_demo: z.boolean().optional().default(false),
});

export function validateCreateEvent(req, res, next) {
  const parsed = createEventSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      error: parsed.error.errors.map((e) => e.message).join('; '),
    });
  }

  const data = parsed.data;
  const startMin = parseTimeToMinutes(data.start_time);
  const endMin = parseTimeToMinutes(data.end_time);

  if (startMin === null || endMin === null) {
    return res.status(400).json({
      success: false,
      error: 'Invalid start_time or end_time format.',
    });
  }

  if (endMin <= startMin) {
    return res.status(400).json({
      success: false,
      error: 'Event end time must be later than start time.',
    });
  }

  req.validatedEvent = data;
  next();
}
