import test from 'node:test';
import assert from 'node:assert/strict';
import { parseTimeToMinutes, validateEventPlan } from '../src/services/eventValidator.js';

const sampleEvent = {
  budget: 50000,
  start_time: '09:00',
  end_time: '17:00',
};

test('parseTimeToMinutes parses 12h and 24h formats', () => {
  assert.equal(parseTimeToMinutes('09:00 AM'), 540);
  assert.equal(parseTimeToMinutes('17:00'), 1020);
  assert.equal(parseTimeToMinutes('invalid'), null);
});

test('validateEventPlan passes for valid budget and non-overlapping schedule', () => {
  const plan = {
    budget: {
      totalBudget: 50000,
      totalAllocated: 45000,
      categories: [
        { name: 'Venue', allocated: 20000 },
        { name: 'Food', allocated: 25000 },
      ],
    },
    schedule: [
      { time: '09:00', endTime: '11:00', activity: 'Opening' },
      { time: '11:00', endTime: '13:00', activity: 'Workshop' },
    ],
    checklist: [
      { id: '1', task: 'Book venue' },
      { id: '2', task: 'Order food' },
      { id: '3', task: 'Setup AV' },
    ],
  };

  const result = validateEventPlan(sampleEvent, plan);
  assert.equal(result.passed, true);
  assert.equal(result.issues.length, 0);
});

test('validateEventPlan rejects budget overrun and overlapping schedule', () => {
  const plan = {
    budget: {
      totalBudget: 50000,
      totalAllocated: 60000,
      categories: [{ name: 'Venue', allocated: 60000 }],
    },
    schedule: [
      { time: '09:00', endTime: '12:00', activity: 'Keynote' },
      { time: '11:00', endTime: '13:00', activity: 'Lunch' },
    ],
    checklist: [{ id: '1', task: 'Book venue' }],
  };

  const result = validateEventPlan(sampleEvent, plan);
  assert.equal(result.passed, false);
  assert.equal(result.budgetValidation.passed, false);
  assert.equal(result.scheduleValidation.passed, false);
});
