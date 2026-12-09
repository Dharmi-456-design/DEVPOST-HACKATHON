import dotenv from 'dotenv';

dotenv.config();

const geminiApiKey = process.env.GEMINI_API_KEY?.trim() || '';
const supabaseUrl = process.env.SUPABASE_URL?.trim() || '';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || '';

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  jwtSecret: process.env.JWT_SECRET || 'agent-trio-dev-jwt-secret-change-in-prod',
  geminiApiKey,
  geminiModel: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
  supabaseUrl,
  supabaseServiceRoleKey,
  isGeminiConfigured: Boolean(geminiApiKey && !geminiApiKey.includes('your_gemini_api_key')),
  isSupabaseConfigured: Boolean(
    supabaseUrl &&
      supabaseServiceRoleKey &&
      !supabaseUrl.includes('your-project') &&
      !supabaseServiceRoleKey.includes('your_supabase')
  ),
};
