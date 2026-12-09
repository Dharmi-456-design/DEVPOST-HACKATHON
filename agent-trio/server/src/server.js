import app from './app.js';
import { env } from './config/env.js';
import { dbService } from './services/dbService.js';

app.listen(env.port, () => {
  console.log(`🚀 Agent Trio Server running on port ${env.port}`);
  console.log(`   Storage mode: ${dbService.mode}`);
  console.log(`   Gemini AI: ${env.isGeminiConfigured ? 'Configured' : 'Not configured (Demo Mode available)'}`);
});
