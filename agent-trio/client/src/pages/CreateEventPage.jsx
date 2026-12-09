import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  AlertCircle,
  Wand2,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Calendar,
  Wallet,
  FileText,
  ClipboardCheck,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { eventApi } from '../services/api';
import { formatINR } from '../utils/formatters';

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

const STEPS = [
  { id: 1, title: 'Event Info', icon: FileText },
  { id: 2, title: 'Date & Timing', icon: Calendar },
  { id: 3, title: 'Budget & Guests', icon: Wallet },
  { id: 4, title: 'Review & Launch', icon: ClipboardCheck },
];

const DEMO_SAMPLE = {
  event_name: 'TechNova 2026 College Tech Fest',
  event_type: 'College Fest',
  event_date: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
  start_time: '09:00',
  end_time: '17:00',
  budget: '50000',
  guest_count: '200',
  location: 'Main Auditorium, Tech Park, Bengaluru',
  requirements: 'Projector, 2 wireless mics, vegetarian lunch, registration desk, Wi-Fi',
  description: 'A full-day college tech fest featuring keynote talks, coding competitions, and networking lunch.',
};

export default function CreateEventPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [step, setStep] = useState(1);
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

  const validateStep = () => {
    setError('');
    if (step === 1) {
      if (!form.event_name.trim() || !form.location.trim()) {
        setError('Please enter both Event Name and Event Location.');
        return false;
      }
    } else if (step === 2) {
      if (!form.event_date) {
        setError('Please select an Event Date.');
        return false;
      }
      if (form.end_time <= form.start_time) {
        setError('Event end time must be later than start time.');
        return false;
      }
    } else if (step === 3) {
      if (Number(form.budget) <= 0 || Number(form.guest_count) <= 0) {
        setError('Budget and expected guests must be greater than 0.');
        return false;
      }
    }
    return true;
  };

  const nextStep = () => {
    if (validateStep()) setStep((s) => Math.min(4, s + 1));
  };

  const prevStep = () => {
    setError('');
    setStep((s) => Math.max(1, s - 1));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep()) return;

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
              Complete the 4-step wizard to launch Mastermind, Workhorse, and Devil&apos;s Advocate.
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

        {/* Stepper */}
        <div className="grid grid-cols-4 gap-2 mb-6">
          {STEPS.map((s) => {
            const Icon = s.icon;
            const active = step === s.id;
            const done = step > s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => s.id < step && setStep(s.id)}
                className={`p-3 rounded-xl border text-left transition ${
                  active
                    ? 'bg-[#6366F1]/15 border-[#6366F1] text-white'
                    : done
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                    : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800 text-slate-400'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  {done ? <CheckCircle2 className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                  <span className="text-xs font-bold">0{s.id}</span>
                </div>
                <p className="text-xs font-semibold truncate">{s.title}</p>
              </button>
            );
          })}
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-center gap-2 text-sm">
            <AlertCircle className="w-4 h-4 shrink-0" /> {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl p-6 sm:p-8 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-xl"
        >
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                className="space-y-5"
              >
                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-500 dark:text-[#A8B1C2]">
                      Event Name *
                    </label>
                    <input
                      type="text"
                      name="event_name"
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
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-500 dark:text-[#A8B1C2]">
                    Event Location *
                  </label>
                  <input
                    type="text"
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    placeholder="e.g. Main Auditorium, Bengaluru"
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
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                className="grid sm:grid-cols-3 gap-5"
              >
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-500 dark:text-[#A8B1C2]">
                    Event Date *
                  </label>
                  <input
                    type="date"
                    name="event_date"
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
                    value={form.end_time}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                className="space-y-5"
              >
                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 text-slate-500 dark:text-[#A8B1C2]">
                      Total Budget (INR ₹) *
                    </label>
                    <input
                      type="number"
                      name="budget"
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
                      min="1"
                      value={form.guest_count}
                      onChange={handleChange}
                      placeholder="200"
                      className={inputClass}
                    />
                  </div>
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
              </motion.div>
            )}

            {step === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                className="space-y-5"
              >
                <div className="p-5 rounded-2xl bg-slate-50 dark:bg-[#171E30] border border-slate-200 dark:border-slate-800 space-y-2 text-sm">
                  <h3 className="font-display font-bold text-lg mb-2">{form.event_name}</h3>
                  <p>
                    <span className="text-slate-400">Type:</span> {form.event_type} •{' '}
                    <span className="text-slate-400">Location:</span> {form.location}
                  </p>
                  <p>
                    <span className="text-slate-400">Date &amp; Time:</span> {form.event_date} ({form.start_time} – {form.end_time})
                  </p>
                  <p>
                    <span className="text-slate-400">Budget:</span> {formatINR(form.budget)} •{' '}
                    <span className="text-slate-400">Guests:</span> {form.guest_count}
                  </p>
                  {form.requirements && (
                    <p className="text-xs text-slate-400 pt-1">Requirements: {form.requirements}</p>
                  )}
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
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between gap-4 mt-8 pt-5 border-t border-slate-200 dark:border-slate-800">
            {step > 1 ? (
              <button
                type="button"
                onClick={prevStep}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-[#171E30] border border-slate-200 dark:border-slate-700 text-sm font-semibold transition"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
            ) : (
              <div />
            )}

            {step < 4 ? (
              <button
                type="button"
                onClick={nextStep}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#6366F1] hover:bg-indigo-500 text-white text-sm font-semibold shadow-lg shadow-indigo-500/25 transition"
              >
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-gradient-to-r from-[#6366F1] to-indigo-500 hover:from-indigo-500 hover:to-[#6366F1] text-white font-semibold shadow-xl shadow-indigo-500/25 transition disabled:opacity-50"
              >
                <Sparkles className="w-5 h-5" />
                {submitting ? 'Creating Event...' : 'GENERATE MY AI EVENT PLAN'}
              </button>
            )}
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
