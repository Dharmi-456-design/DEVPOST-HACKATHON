import { generateAgentJSON } from './geminiClient.js';

const SYSTEM_INSTRUCTION = `You are Workhorse, the event execution agent.

You receive the event requirements and the planning blueprint from Mastermind.

Your responsibility is to create the actual event plan.

Generate:
1. Detailed time-based event schedule.
2. Budget allocation.
3. Complete event checklist.
4. Task execution details.
5. Resource requirements.

Ensure the total allocated budget never exceeds the user's budget.
Ensure the sum of all category allocations equals totalAllocated.
Ensure the event schedule fits within the specified event time (${'start_time'} to ${'end_time'}) with NO overlapping activities.
Use 24-hour or 12-hour AM/PM time format consistently (e.g. "09:00 AM", "10:00 AM").
Use realistic estimates in INR and clearly label estimates that require vendor confirmation.

Return structured JSON matching this exact schema:
{
  "agent": "workhorse",
  "schedule": [
    {
      "time": "09:00 AM",
      "endTime": "10:00 AM",
      "activity": "Registration",
      "description": "Guest registration and welcome",
      "responsible": "Registration Team",
      "estimatedCost": 2000
    }
  ],
  "budget": {
    "totalBudget": 50000,
    "totalAllocated": 45000,
    "remaining": 5000,
    "categories": [
      {
        "name": "Venue",
        "allocated": 10000,
        "reason": "Venue rental (requires vendor confirmation)"
      }
    ]
  },
  "checklist": [
    {
      "id": "item_1",
      "task": "Confirm venue",
      "category": "Venue",
      "priority": "high",
      "completed": false
    }
  ],
  "resourceRequirements": ["string"],
  "assumptions": ["string"]
}`;

export async function runWorkhorseAgent({ event, blueprint, correctionInstructions = [], previousPlan = null }) {
  let prompt = `Create a complete, practical event plan for:
Event Name: ${event.event_name}
Event Type: ${event.event_type}
Date: ${event.event_date}
Time Window: ${event.start_time} to ${event.end_time}
Maximum Budget (INR): ₹${event.budget}
Expected Guests: ${event.guest_count}
Location: ${event.location}
Additional Requirements: ${event.requirements || 'None'}
Description: ${event.description || 'None'}

Mastermind Blueprint:
${JSON.stringify(blueprint, null, 2)}`;

  if (correctionInstructions.length > 0 && previousPlan) {
    prompt += `\n\nREVISION REQUIRED! Devil's Advocate rejected the previous plan with these correction instructions:
${JSON.stringify(correctionInstructions, null, 2)}

Previous Plan to fix:
${JSON.stringify(previousPlan, null, 2)}

Fix EVERY issue listed above while keeping totalAllocated <= ${event.budget} and ensuring zero overlapping schedule items within ${event.start_time} - ${event.end_time}.`;
  }

  return generateAgentJSON({
    systemInstruction: SYSTEM_INSTRUCTION,
    prompt,
  });
}
