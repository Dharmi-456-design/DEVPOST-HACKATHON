import { GoogleGenAI } from '@google/genai';
import { env } from '../../config/env.js';

let aiClient = null;

function getClient() {
  if (!env.isGeminiConfigured) {
    throw new Error('GEMINI_API_KEY is not configured. Enable Demo Mode or add GEMINI_API_KEY in server/.env.');
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({ apiKey: env.geminiApiKey });
  }
  return aiClient;
}

export async function generateAgentJSON({ systemInstruction, prompt }) {
  const ai = getClient();
  const response = await ai.models.generateContent({
    model: env.geminiModel,
    contents: prompt,
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      temperature: 0.4,
    },
  });

  const rawText = response.text?.trim();
  if (!rawText) {
    throw new Error('Empty response received from Gemini API.');
  }

  // Strip markdown code fences if present
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  return JSON.parse(cleaned);
}
