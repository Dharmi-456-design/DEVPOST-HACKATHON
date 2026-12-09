/**
 * Parse time string like "09:00 AM", "14:30", "9:30 pm" into minutes since midnight.
 * Returns null if unparseable.
 */
export function parseTimeToMinutes(timeStr) {
  if (!timeStr || typeof timeStr !== 'string') return null;
  const cleaned = timeStr.trim().toUpperCase();

  // 12-hour format: e.g. "09:00 AM" or "9:30PM"
  const match12 = cleaned.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/);
  if (match12) {
    let hours = Number(match12[1]);
    const minutes = Number(match12[2]);
    const period = match12[3];
    if (hours < 1 || hours > 12 || minutes < 0 || minutes > 59) return null;
    if (period === 'AM' && hours === 12) hours = 0;
    if (period === 'PM' && hours !== 12) hours += 12;
    return hours * 60 + minutes;
  }

  // 24-hour format: e.g. "09:00" or "18:30"
  const match24 = cleaned.match(/^(\d{1,2}):(\d{2})$/);
  if (match24) {
    const hours = Number(match24[1]);
    const minutes = Number(match24[2]);
    if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
    return hours * 60 + minutes;
  }

  return null;
}

/**
 * Deterministic backend validation of a generated event plan.
 * A model-generated approval must NEVER override failed deterministic validation.
 */
export function validateEventPlan(event, plan) {
  const issues = [];
  const warnings = [];

  const maxBudget = Number(event.budget);
  const budget = plan?.budget || {};
  const categories = Array.isArray(budget.categories) ? budget.categories : [];
  const sumCategories = categories.reduce((sum, c) => sum + Number(c.allocated || 0), 0);
  const totalAllocated = Number(budget.totalAllocated ?? sumCategories);

  // 1. Budget checks
  if (categories.length === 0) {
    issues.push('Budget breakdown has no categories.');
  }
  if (totalAllocated > maxBudget) {
    issues.push(
      `Total allocated budget (₹${totalAllocated.toLocaleString('en-IN')}) exceeds maximum budget (₹${maxBudget.toLocaleString('en-IN')}).`
    );
  }
  if (Math.abs(sumCategories - totalAllocated) > 1) {
    issues.push(
      `Sum of budget categories (₹${sumCategories.toLocaleString('en-IN')}) does not match totalAllocated (₹${totalAllocated.toLocaleString('en-IN')}).`
    );
  }
  if (categories.some((c) => Number(c.allocated) < 0)) {
    issues.push('Budget categories cannot have negative allocations.');
  }

  // 2. Schedule checks
  const schedule = Array.isArray(plan?.schedule) ? plan.schedule : [];
  const eventStartMin = parseTimeToMinutes(event.start_time);
  const eventEndMin = parseTimeToMinutes(event.end_time);
  const conflicts = [];

  if (schedule.length === 0) {
    issues.push('Event schedule is empty.');
  }

  const parsedSlots = schedule.map((item, idx) => {
    const start = parseTimeToMinutes(item.time);
    const end = parseTimeToMinutes(item.endTime);
    if (start === null || end === null) {
      issues.push(`Schedule item #${idx + 1} ("${item.activity || 'Untitled'}") has invalid time format.`);
    } else if (end <= start) {
      issues.push(`Schedule item "${item.activity}" ends before or at its start time (${item.time} - ${item.endTime}).`);
    } else {
      if (eventStartMin !== null && start < eventStartMin) {
        issues.push(`Schedule item "${item.activity}" starts (${item.time}) before event start (${event.start_time}).`);
      }
      if (eventEndMin !== null && end > eventEndMin) {
        issues.push(`Schedule item "${item.activity}" ends (${item.endTime}) after event end (${event.end_time}).`);
      }
    }
    return { idx, activity: item.activity || `Item ${idx + 1}`, start, end };
  });

  // Check overlapping activities
  const validSlots = parsedSlots
    .filter((s) => s.start !== null && s.end !== null && s.end > s.start)
    .sort((a, b) => a.start - b.start);

  for (let i = 0; i < validSlots.length - 1; i++) {
    const curr = validSlots[i];
    const next = validSlots[i + 1];
    if (curr.end > next.start) {
      const conflictMsg = `Schedule conflict: "${curr.activity}" overlaps with "${next.activity}".`;
      conflicts.push(conflictMsg);
      issues.push(conflictMsg);
    }
  }

  // 3. Checklist check
  const checklist = Array.isArray(plan?.checklist) ? plan.checklist : [];
  if (checklist.length < 3) {
    warnings.push('Checklist has fewer than 3 items; consider adding more operational tasks.');
  }

  return {
    passed: issues.length === 0,
    issues,
    warnings,
    budgetValidation: {
      passed: totalAllocated <= maxBudget && Math.abs(sumCategories - totalAllocated) <= 1 && categories.length > 0,
      allocated: totalAllocated,
      maximum: maxBudget,
    },
    scheduleValidation: {
      passed: conflicts.length === 0 && schedule.length > 0 && !issues.some((i) => i.includes('Schedule item')),
      conflicts,
    },
  };
}
