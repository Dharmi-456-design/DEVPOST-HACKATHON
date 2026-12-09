import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';
import { supabase } from '../config/supabase.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../../data');
const LOCAL_DB_PATH = path.join(DATA_DIR, 'local-db.json');

function ensureLocalDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(LOCAL_DB_PATH)) {
    const initial = { users: [], events: [], event_plans: [], agent_logs: [] };
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(initial, null, 2), 'utf-8');
  }
}

function readLocalDb() {
  ensureLocalDb();
  return JSON.parse(fs.readFileSync(LOCAL_DB_PATH, 'utf-8'));
}

function writeLocalDb(data) {
  ensureLocalDb();
  fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

export const dbService = {
  mode: supabase ? 'supabase' : 'local_fallback',

  async createUser({ name, email, password_hash }) {
    const record = {
      id: uuidv4(),
      name,
      email: email.toLowerCase(),
      password_hash,
      created_at: new Date().toISOString(),
    };

    if (supabase) {
      const { data, error } = await supabase.from('users').insert(record).select().single();
      if (error) throw error;
      return data;
    }

    const db = readLocalDb();
    db.users = db.users || [];
    db.users.push(record);
    writeLocalDb(db);
    return record;
  },

  async findUserByEmail(email) {
    const normalized = email.toLowerCase();
    if (supabase) {
      const { data, error } = await supabase.from('users').select('*').eq('email', normalized).maybeSingle();
      if (error) throw error;
      return data;
    }

    const db = readLocalDb();
    return (db.users || []).find((u) => u.email === normalized) || null;
  },

  async findUserById(id) {
    if (supabase) {
      const { data, error } = await supabase.from('users').select('id, name, email, created_at').eq('id', id).maybeSingle();
      if (error) throw error;
      return data;
    }

    const db = readLocalDb();
    const user = (db.users || []).find((u) => u.id === id);
    if (!user) return null;
    const { password_hash: _, ...safe } = user;
    return safe;
  },

  async createEvent(eventData, userId = null) {
    const record = {
      id: uuidv4(),
      user_id: userId,
      event_name: eventData.event_name,
      event_type: eventData.event_type,
      event_date: eventData.event_date,
      start_time: eventData.start_time,
      end_time: eventData.end_time,
      budget: Number(eventData.budget),
      guest_count: Number(eventData.guest_count),
      location: eventData.location,
      requirements: eventData.requirements || '',
      description: eventData.description || '',
      status: eventData.status || 'draft',
      is_demo: Boolean(eventData.is_demo),
      created_at: new Date().toISOString(),
    };

    if (supabase) {
      const { data, error } = await supabase.from('events').insert(record).select().single();
      if (error) throw error;
      return data;
    }

    const db = readLocalDb();
    db.events.unshift(record);
    writeLocalDb(db);
    return record;
  },

  async getEvents(userId = null) {
    if (supabase) {
      let query = supabase.from('events').select('*').order('created_at', { ascending: false });
      if (userId) query = query.eq('user_id', userId);
      const { data, error } = await query;
      if (error) throw error;
      return data;
    }

    const db = readLocalDb();
    const list = userId ? db.events.filter((e) => e.user_id === userId) : db.events;
    return list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  },

  async getEventById(id) {
    if (supabase) {
      const { data, error } = await supabase.from('events').select('*').eq('id', id).maybeSingle();
      if (error) throw error;
      return data;
    }

    const db = readLocalDb();
    return db.events.find((e) => e.id === id) || null;
  },

  async updateEventStatus(id, status) {
    if (supabase) {
      const { data, error } = await supabase
        .from('events')
        .update({ status })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    }

    const db = readLocalDb();
    const idx = db.events.findIndex((e) => e.id === id);
    if (idx === -1) return null;
    db.events[idx].status = status;
    writeLocalDb(db);
    return db.events[idx];
  },

  async deleteEvent(id) {
    if (supabase) {
      const { error } = await supabase.from('events').delete().eq('id', id);
      if (error) throw error;
      return true;
    }

    const db = readLocalDb();
    db.events = db.events.filter((e) => e.id !== id);
    db.event_plans = db.event_plans.filter((p) => p.event_id !== id);
    db.agent_logs = db.agent_logs.filter((l) => l.event_id !== id);
    writeLocalDb(db);
    return true;
  },

  async upsertEventPlan(eventId, planData) {
    const now = new Date().toISOString();
    const payload = {
      event_id: eventId,
      mastermind_blueprint: planData.mastermind_blueprint || {},
      schedule: planData.schedule || [],
      budget_breakdown: planData.budget_breakdown || {},
      checklist: planData.checklist || [],
      resource_requirements: planData.resource_requirements || [],
      assumptions: planData.assumptions || [],
      risk_assessment: planData.risk_assessment || [],
      warnings: planData.warnings || [],
      issues: planData.issues || [],
      validation_status: planData.validation_status || 'pending',
      review_score: Number(planData.review_score || 0),
      revision_count: Number(planData.revision_count || 0),
      is_demo: Boolean(planData.is_demo),
      updated_at: now,
    };

    if (supabase) {
      const { data, error } = await supabase
        .from('event_plans')
        .upsert({ id: uuidv4(), created_at: now, ...payload }, { onConflict: 'event_id' })
        .select()
        .single();
      if (error) throw error;
      return data;
    }

    const db = readLocalDb();
    const idx = db.event_plans.findIndex((p) => p.event_id === eventId);
    if (idx >= 0) {
      db.event_plans[idx] = { ...db.event_plans[idx], ...payload };
      writeLocalDb(db);
      return db.event_plans[idx];
    }
    const created = { id: uuidv4(), created_at: now, ...payload };
    db.event_plans.push(created);
    writeLocalDb(db);
    return created;
  },

  async getEventPlan(eventId) {
    if (supabase) {
      const { data, error } = await supabase
        .from('event_plans')
        .select('*')
        .eq('event_id', eventId)
        .maybeSingle();
      if (error) throw error;
      return data;
    }

    const db = readLocalDb();
    return db.event_plans.find((p) => p.event_id === eventId) || null;
  },

  async addAgentLog(logData) {
    const record = {
      id: uuidv4(),
      event_id: logData.event_id,
      agent_name: logData.agent_name,
      status: logData.status,
      message: logData.message || '',
      input_data: logData.input_data || {},
      output_data: logData.output_data || {},
      feedback: logData.feedback || '',
      revision_number: Number(logData.revision_number || 0),
      created_at: new Date().toISOString(),
    };

    if (supabase) {
      const { data, error } = await supabase.from('agent_logs').insert(record).select().single();
      if (error) throw error;
      return data;
    }

    const db = readLocalDb();
    db.agent_logs.push(record);
    writeLocalDb(db);
    return record;
  },

  async getAgentLogs(eventId) {
    if (supabase) {
      const { data, error } = await supabase
        .from('agent_logs')
        .select('*')
        .eq('event_id', eventId)
        .order('created_at', { ascending: true });
      if (error) throw error;
      return data;
    }

    const db = readLocalDb();
    return db.agent_logs
      .filter((l) => l.event_id === eventId)
      .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
  },

  async clearAgentLogs(eventId) {
    if (supabase) {
      const { error } = await supabase.from('agent_logs').delete().eq('event_id', eventId);
      if (error) throw error;
      return true;
    }

    const db = readLocalDb();
    db.agent_logs = db.agent_logs.filter((l) => l.event_id !== eventId);
    writeLocalDb(db);
    return true;
  },
};
