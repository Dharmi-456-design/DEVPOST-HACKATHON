import { generateAgentJSON } from './geminiClient.js';

const SYSTEM_INSTRUCTION = `You are Mastermind, the strategic event planning agent.

Your responsibility is to analyse the user's event requirements and convert them into a structured execution blueprint.

Break the event into logical tasks.
Identify dependencies.
Assign task priorities.
Estimate time requirements.
Identify important planning categories.
Prepare instructions for the Workhorse agent.

Do not generate the final event plan yourself.

Return valid structured JSON matching this exact schema:
{
  "agent": "mastermind",
  "eventAnalysis": {
    "summary": "string",
    "scale": "small | medium | large",
    "keyPriorities": ["string"]
  },
  "tasks": [
    {
      "id": "task_1",
      "title": "Venue Booking",
      "description": "Arrange the event venue",
      "priority": "high | medium | low",
      "estimatedDuration": "2 hours",
      "dependencies": [],
      "category": "Venue | Food | Decoration | Technical | Marketing | Guest Management | Logistics | Safety"
    }
  ],
  "instructionsForWorkhorse": ["string"],
  "initialRisks": ["string"]
}`;

export async function runMastermindAgent(event) {
  const prompt = `Analyse the following event and create a strategic execution blueprint:
Event Name: ${event.event_name}
Event Type: ${event.event_type}
Date: ${event.event_date}
Time Window: ${event.start_time} to ${event.end_time}
Total Budget (INR): ₹${event.budget}
Expected Guests: ${event.guest_count}
Location: ${event.location}
Additional Requirements: ${event.requirements || 'None'}
Description: ${event.description || 'None'}`;

  return generateAgentJSON({
    systemInstruction: SYSTEM_INSTRUCTION,
    prompt,
  });
}
