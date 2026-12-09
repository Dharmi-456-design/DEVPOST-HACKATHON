import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PlusCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Wallet,
  Trash2,
  ArrowRight,
  Cpu,
  AlertTriangle,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { eventApi } from '../services/api';
import { formatINR } from '../utils/formatters';

export default function DashboardPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [storageMode, setStorageMode] = useState('');
  const [error, setError] = useState('');

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const res = await eventApi.list();
      setEvents(res.data || []);
      setStorageMode(res.storageMode || '');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleDelete = async (id) => {
    try {
      await eventApi.delete(id);
      setEvents((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete event');
    }
  };

  const totalBudget = events.reduce((sum, e) => sum + Number(e.budget || 0), 0);
  const approvedCount = events.filter((e) => e.status === 'approved').length;
  const upcomingCount = events.filter((e) => new Date(e.event_date) >= new Date()).length;

  const stats = [
    { label: 'Total Events', value: events.length, icon: Calendar, color: 'text-indigo-400' },
    { label: 'Approved Plans', value: approvedCount, icon: CheckCircle2, color: 'text-emerald-400' },
    { label: 'Upcoming Events', value: upcomingCount, icon: Clock, color: 'text-cyan-400' },
    { label: 'Total Planned Budget', value: formatINR(totalBudget), icon: Wallet, color: 'text-amber-400' },
  ];

  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold">Event Command Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-[#A8B1C2] mt-1">
            Monitor your AI-planned events, budgets, and agent orchestration status.
            {storageMode === 'local_fallback' && (
              <span className="ml-2 inline-block px-2 py-0.5 text-xs rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                Local Dev Storage
              </span>
            )}
          </p>
        </div>
        <Link
          to="/create"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#6366F1] hover:bg-indigo-500 text-white font-semibold shadow-lg shadow-indigo-500/25 transition"
        >
          <PlusCircle className="w-4 h-4" /> Create New Event
        </Link>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-center gap-2 text-sm">
          <AlertTriangle className="w-4 h-4 shrink-0" /> {error}
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.label}
              className="rounded-2xl p-5 bg-white dark:bg-[#171E30] border border-slate-200 dark:border-slate-800 shadow-sm"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-[#A8B1C2]">
                  {s.label}
                </span>
                <Icon className={`w-5 h-5 ${s.color}`} />
              </div>
              <div className="font-display text-2xl font-bold">{s.value}</div>
            </div>
          );
        })}
      </div>

      {/* Events List */}
      <div className="rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2 className="font-display font-bold text-lg">Recent Events</h2>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-500 dark:text-[#A8B1C2]">Loading events...</div>
        ) : events.length === 0 ? (
          <div className="p-12 text-center">
            <Cpu className="w-12 h-12 text-indigo-400 mx-auto mb-3 opacity-80" />
            <h3 className="font-display text-lg font-bold mb-1">No events planned yet</h3>
            <p className="text-sm text-slate-500 dark:text-[#A8B1C2] mb-5">
              Create your first event and watch Mastermind, Workhorse, and Devil&apos;s Advocate collaborate.
            </p>
            <Link
              to="/create?demo=true"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#6366F1] text-white text-sm font-semibold"
            >
              Try Demo Event <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {events.map((ev) => (
              <div
                key={ev.id}
                className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-[#171E30]/60 transition"
              >
                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h3 className="font-display font-bold text-lg">{ev.event_name}</h3>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                      {ev.event_type}
                    </span>
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                        ev.status === 'approved'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : ev.status === 'needs_manual_review'
                          ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          : 'bg-slate-500/10 text-slate-400 border border-slate-500/20'
                      }`}
                    >
                      {ev.status}
                    </span>
                    {ev.is_demo && (
                      <span className="text-xs px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                        Demo
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-500 dark:text-[#A8B1C2] mt-1">
                    {ev.event_date} • {ev.start_time}–{ev.end_time} • {ev.location} • {ev.guest_count} guests •{' '}
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {formatINR(ev.budget)}
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to={`/events/${ev.id}/control-room`}
                    className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-[#171E30] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition"
                  >
                    Control Room
                  </Link>
                  {ev.status === 'approved' || ev.status === 'needs_manual_review' ? (
                    <Link
                      to={`/events/${ev.id}/report`}
                      className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#6366F1] hover:bg-indigo-500 text-white transition"
                    >
                      View Report
                    </Link>
                  ) : null}
                  <button
                    onClick={() => handleDelete(ev.id)}
                    aria-label="Delete event"
                    className="p-2 rounded-lg text-rose-400 hover:bg-rose-500/10 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
