import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Sparkles, AlertCircle, Wand2 } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { eventApi } from '../services/api';

const EVENT_TYPES = [
  'College Fest',
  'Workshop',
  'Birthday Party',
  'Wedding',
  'Conference',
  'Seminar',
  'Cultural Event',
  'Sports Event',
  'Custom Event',
];

const DEMO_SAMPLE = {
  event_name: 'TechNova 2026 AI Summit',
  event_type: 'Conference',
  event_date: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
  start_time: '09:00',
  end_time: '17:00',
  budget: '50000',
  guest_count: '150',
  location: 'Main Auditorium, Tech Park, Bengaluru',
  requirements: 'Projector, 2 wireless mics, vegetarian lunch, registration desk, Wi-Fi',
  description: 'A full-day AI & developer conference featuring keynote talks, networking lunch, and hands-on workshops.',
};

export default function CreateEventPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [useDemo, setUseDemo] = useState(searchParams.get('demo') === 'true');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState(
    searchParams.get('demo') === 'true'
      ? DEMO_SAMPLE
      : {
          event_name: '',
          event_type: 'College Fest',
          event_date: '',
          start_time: '09:00',
          end_time: '17:00',
          budget: '',
          guest_count: '',
          location: '',
          requirements: '',
          description: '',
        }
  );

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const loadSample = () => {
    setForm(DEMO_SAMPLE);
    setUseDemo(true);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.end_time <= form.start_time) {
      setError('Event end time must be later than start time.');
      return;
    }
    if (Number(form.budget) <= 0 || Number(form.guest_count) <= 0) {
      setError('Budget and expected guests must be greater than 0.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await eventApi.create({
        ...form,
        budget: Number(form.budget),
        guest_count: Number(form.guest_count),
        is_demo: useDemo,
      });
      navigate(`/events/${res.data.id}/control-room?autostart=true&demo=${useDemo}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create event');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-[#080B14] border border-slate-200 dark:border-slate-800 focus:border-[#6366F1] focus:ring-2 focus:ring-indigo-500/20 outline-none transition text-sm';

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="font-display text-3xl font-bold">Create New Event</h1>
            <p className="text-sm text-slate-500 dark:text-[#A8B1C2] mt-1">
              Provide your event details and let the three AI agents orchestrate the plan.
            </p>
          </div>
          <button
            type="button"
            onClick={loadSample}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#171E30] hover:bg-slate-800 text-cyan-300 text-xs font-semibold border border-cyan-500/30 transition"
          >
            <Wand2 className="w-4 h-4" /> Load Demo Sample
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-center gap-2 text-sm">
            <AlertCircle className="w-4 h-4 shrink-0" /> {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl p-6 sm:p-8 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 space-y-5 shadow-xl"
        >
          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-500 dark:text-[#A8B1C2]">
                Event Name *
              </label>
              <input
                type="text"
                name="event_name"
                required
                value={form.event_name}
                onChange={handleChange}
                placeholder="e.g. TechNova 2026"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-500 dark:text-[#A8B1C2]">
                Event Type *
              </label>
              <select name="event_type" value={form.event_type} onChange={handleChange} className={inputClass}>
                {EVENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-500 dark:text-[#A8B1C2]">
                Event Date *
              </label>
              <input
                type="date"
                name="event_date"
                required
                value={form.event_date}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-500 dark:text-[#A8B1C2]">
                Start Time *
              </label>
              <input
                type="time"
                name="start_time"
                required
                value={form.start_time}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-500 dark:text-[#A8B1C2]">
                End Time *
              </label>
              <input
                type="time"
                name="end_time"
                required
                value={form.end_time}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-500 dark:text-[#A8B1C2]">
                Total Budget (INR ₹) *
              </label>
              <input
                type="number"
                name="budget"
                required
                min="100"
                value={form.budget}
                onChange={handleChange}
                placeholder="50000"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-500 dark:text-[#A8B1C2]">
                Expected Guests *
              </label>
              <input
                type="number"
                name="guest_count"
                required
                min="1"
                value={form.guest_count}
                onChange={handleChange}
                placeholder="150"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-500 dark:text-[#A8B1C2]">
              Event Location *
            </label>
            <input
              type="text"
              name="location"
              required
              value={form.location}
              onChange={handleChange}
              placeholder="e.g. Main Auditorium, Bengaluru"
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-500 dark:text-[#A8B1C2]">
              Additional Requirements
            </label>
            <input
              type="text"
              name="requirements"
              value={form.requirements}
              onChange={handleChange}
              placeholder="e.g. Vegetarian catering, projector, stage lighting"
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-500 dark:text-[#A8B1C2]">
              Event Description
            </label>
            <textarea
              name="description"
              rows={3}
              value={form.description}
              onChange={handleChange}
              placeholder="Describe the goal, audience, and vibe of your event..."
              className={inputClass}
            />
          </div>

          <div className="flex items-center justify-between p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/20">
            <div>
              <p className="text-sm font-semibold">Simulated Demo Mode</p>
              <p className="text-xs text-slate-500 dark:text-[#A8B1C2]">
                Run without a Gemini API key to demonstrate the full rejection &amp; correction loop.
              </p>
            </div>
            <input
              type="checkbox"
              checked={useDemo}
              onChange={(e) => setUseDemo(e.target.checked)}
              className="w-5 h-5 accent-[#6366F1] cursor-pointer"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#6366F1] to-indigo-500 hover:from-indigo-500 hover:to-[#6366F1] text-white font-semibold shadow-xl shadow-indigo-500/25 flex items-center justify-center gap-2 transition disabled:opacity-50"
          >
            <Sparkles className="w-5 h-5" />
            {submitting ? 'Creating Event...' : 'Generate AI Event Plan'}
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
}
