import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('agent-trio-token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authApi = {
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
};

export const eventApi = {
  health: () => api.get('/health').then((r) => r.data),
  list: () => api.get('/events').then((r) => r.data),
  get: (id) => api.get(`/events/${id}`).then((r) => r.data),
  create: (payload) => api.post('/events', payload).then((r) => r.data),
  delete: (id) => api.delete(`/events/${id}`).then((r) => r.data),
  getPlan: (id) => api.get(`/events/${id}/plan`).then((r) => r.data),
  getAgents: (id) => api.get(`/events/${id}/agents`).then((r) => r.data),
  toggleChecklist: (eventId, itemId) =>
    api.patch(`/events/${eventId}/checklist/${itemId}`).then((r) => r.data),
  updatePlan: (eventId, payload) =>
    api.patch(`/events/${eventId}/plan`, payload).then((r) => r.data),
};

export async function streamGeneratePlan(eventId, { demo = false, onMessage, onError }) {
  try {
    const token = localStorage.getItem('agent-trio-token');
    const response = await fetch(`${API_BASE_URL}/events/${eventId}/generate?stream=true`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ demo }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(errText || `HTTP ${response.status}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const parts = buffer.split('\n\n');
      buffer = parts.pop() || '';

      for (const part of parts) {
        const line = part.trim();
        if (line.startsWith('data: ')) {
          const jsonStr = line.slice(6);
          try {
            const parsed = JSON.parse(jsonStr);
            onMessage?.(parsed);
          } catch {
            // ignore malformed chunk
          }
        }
      }
    }
  } catch (err) {
    onError?.(err);
  }
}
