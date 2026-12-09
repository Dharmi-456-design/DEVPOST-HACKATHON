import { createClient } from '@supabase/supabase-js';
import { env } from './env.js';

export const supabase = env.isSupabaseConfigured
  ? createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
      auth: { persistSession: false },
    })
  : null;
