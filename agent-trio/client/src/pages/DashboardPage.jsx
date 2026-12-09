import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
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
  Search,
  Sparkles,
  Users,
  MapPin,
  Brain,
  Hammer,
  ShieldAlert,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { eventApi } from '../services/api';
import { formatINR } from '../utils/formatters';

export default function DashboardPage() {
  const { user } = useAuth();
  const location = useLocation();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [storageMode, setStorageMode] = useState('');
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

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

  useEffect(() => {
    if (location.hash) {
      const el = document.getElementById(location.hash.slice(1));
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }, [location.hash]);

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

  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      const matchesSearch =
        ev.event_name.toLowerCase().includes(search.toLowerCase()) ||
        ev.location.toLowerCase().includes(search.toLowerCase()) ||
        ev.event_type.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'all' || ev.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [events, search, statusFilter]);

  const budgetChartData = useMemo(() => {
    const map = {};
    events.forEach((ev) => {
      map[ev.event_type] = (map[ev.event_type] || 0) + Number(ev.budget || 0);
    });
    return Object.entries(map).map(([name, budget]) => ({ name, budget }));
  }, [events]);

  const stats = [
    { label: 'Total Events', value: events.length, icon: Calendar, color: 'text-indigo-400', bg: 'from-indigo-500/15 to-transparent' },
    { label: 'Approved Plans', value: approvedCount, icon: CheckCircle2, color: 'text-emerald-400', bg: 'from-emerald-500/15 to-transparent' },
    { label: 'Upcoming Events', value: upcomingCount, icon: Clock, color: 'text-cyan-400', bg: 'from-cyan-500/15 to-transparent' },
    { label: 'Total Planned Budget', value: formatINR(totalBudget), icon: Wallet, color: 'text-amber-400', bg: 'from-amber-500/15 to-transparent' },
  ];

  return (
    <DashboardLayout>
      {/* Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl p-6 sm:p-8 mb-8 bg-gradient-to-br from-[#171E30] via-[#111827] to-[#080B14] border border-indigo-500/25 text-white relative overflow-hidden"
      >
        <div className="absolute right-0 top-0 w-72 h-72 bg-[#6366F1]/15 rounded-full blur-[90px] pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap mb-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                <Sparkles className="w-3.5 h-3.5 text-[#22D3EE]" /> Command Center
              </span>
              {storageMode === 'local_fallback' && (
                <span className="px-2.5 py-1 text-xs rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  Local Dev Storage
                </span>
              )}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold">
              Welcome back{user?.name ? `, ${user.name}` : ''}!
            </h1>
            <p className="text-sm text-[#A8B1C2] mt-1">
              Orchestrate Mastermind, Workhorse, and Devil&apos;s Advocate across all your events.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/create?demo=true"
              className="px-4 py-2.5 rounded-xl bg-[#171E30] hover:bg-slate-800 border border-slate-700 text-sm font-semibold transition"
            >
              Try Demo Event
            </Link>
            <Link
              to="/create"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#6366F1] hover:bg-indigo-500 text-white text-sm font-semibold shadow-lg shadow-indigo-500/25 transition"
            >
              <PlusCircle className="w-4 h-4" /> Create New Event
            </Link>
          </div>
        </div>
      </motion.div>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-center gap-2 text-sm">
          <AlertTriangle className="w-4 h-4 shrink-0" /> {error}
        </div>
      )}

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((s, idx) => {
          const Icon = s.icon;
          return (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.07 }}
              whileHover={{ y: -3 }}
              className={`rounded-2xl p-5 bg-gradient-to-br ${s.bg} bg-white dark:bg-[#171E30] border border-slate-200 dark:border-slate-800 shadow-sm`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-[#A8B1C2]">
                  {s.label}
                </span>
                <Icon className={`w-5 h-5 ${s.color}`} />
              </div>
              <div className="font-display text-2xl font-bold">{s.value}</div>
            </motion.div>
          );
        })}
      </div>

      {/* Analytics + Agent Trio Overview Row */}
      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        <div id="budget" className="lg:col-span-2 rounded-2xl p-6 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 scroll-mt-20">
          <h2 className="font-display font-bold text-lg mb-4">Budget Allocation by Event Type</h2>
          {budgetChartData.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-sm text-slate-500 dark:text-[#A8B1C2]">
              Create an event to visualize budget distribution.
            </div>
          ) : (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={budgetChartData}>
                  <defs>
                    <linearGradient id="budgetGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366F1" stopOpacity={0.55} />
                      <stop offset="95%" stopColor="#22D3EE" stopOpacity={0.05} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip formatter={(val) => formatINR(val)} />
                  <Area type="monotone" dataKey="budget" stroke="#6366F1" strokeWidth={2.5} fill="url(#budgetGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div id="pipeline" className="rounded-2xl p-6 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 flex flex-col justify-between scroll-mt-20">
          <div>
            <h2 className="font-display font-bold text-lg mb-4">Agent Trio Pipeline</h2>
            <div className="space-y-3">
              {[
                { name: 'Mastermind', role: 'Strategic Blueprint', icon: Brain, color: 'text-indigo-400' },
                { name: 'Workhorse', role: 'Schedule & Budget', icon: Hammer, color: 'text-cyan-400' },
                { name: "Devil's Advocate", role: 'Quality & Risk Audit', icon: ShieldAlert, color: 'text-amber-400' },
              ].map((a) => {
                const Icon = a.icon;
                return (
                  <div
                    key={a.name}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-[#171E30] border border-slate-200 dark:border-slate-800 flex items-center gap-3"
                  >
                    <Icon className={`w-5 h-5 ${a.color}`} />
                    <div>
                      <p className="text-sm font-semibold">{a.name}</p>
                      <p className="text-xs text-slate-500 dark:text-[#A8B1C2]">{a.role}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <Link
            to="/create"
            className="mt-4 w-full py-2.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 text-xs font-semibold text-center border border-indigo-500/20 transition"
          >
            Launch New Orchestration →
          </Link>
        </div>
      </div>

      {/* Upcoming Timeline + Quick AI Actions */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <div id="timeline" className="rounded-2xl p-6 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 scroll-mt-20">
          <h2 className="font-display font-bold text-lg mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-[#22D3EE]" /> Upcoming Event Timeline
          </h2>
          {events.filter((e) => new Date(e.event_date) >= new Date()).length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-[#A8B1C2]">No upcoming events scheduled.</p>
          ) : (
            <div className="space-y-3">
              {events
                .filter((e) => new Date(e.event_date) >= new Date())
                .slice(0, 3)
                .map((ev) => (
                  <Link
                    key={ev.id}
                    to={`/events/${ev.id}/control-room`}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-[#171E30] border border-slate-200 dark:border-slate-800 hover:border-indigo-500/40 flex items-center justify-between transition"
                  >
                    <div>
                      <p className="text-sm font-semibold">{ev.event_name}</p>
                      <p className="text-xs text-slate-500 dark:text-[#A8B1C2]">
                        {ev.event_date} • {ev.start_time}–{ev.end_time}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-indigo-400">{formatINR(ev.budget)}</span>
                  </Link>
                ))}
            </div>
          )}
        </div>

        <div id="timeline" className="rounded-2xl p-6 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 scroll-mt-20">
          <h2 className="font-display font-bold text-lg mb-4 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#6366F1]" /> Quick AI Actions
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <Link
              to="/create?demo=true"
              className="p-3.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 text-xs font-semibold text-indigo-300 transition"
            >
              ⚡ Run Interactive Demo
            </Link>
            <Link
              to="/create"
              className="p-3.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/20 text-xs font-semibold text-cyan-300 transition"
            >
              ➕ Plan Custom Event
            </Link>
            {events[0] && (
              <Link
                to={`/events/${events[0].id}/control-room`}
                className="p-3.5 rounded-xl bg-slate-100 dark:bg-[#171E30] hover:border-indigo-500/40 border border-slate-200 dark:border-slate-800 text-xs font-semibold transition"
              >
                🎛️ Latest Control Room
              </Link>
            )}
            {events.find((e) => e.status === 'approved') && (
              <Link
                to={`/events/${events.find((e) => e.status === 'approved').id}/report`}
                className="p-3.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-xs font-semibold text-emerald-300 transition"
              >
                📄 Latest Approved Report
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Events List with Search & Filter */}
      <div id="events" className="rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 overflow-hidden scroll-mt-20">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-display font-bold text-lg">Your Events ({filteredEvents.length})</h2>
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search events..."
                className="pl-9 pr-3 py-1.5 rounded-lg text-xs bg-slate-100 dark:bg-[#171E30] border border-slate-200 dark:border-slate-700 outline-none focus:border-[#6366F1]"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 rounded-lg text-xs bg-slate-100 dark:bg-[#171E30] border border-slate-200 dark:border-slate-700 outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="approved">Approved</option>
              <option value="needs_manual_review">Needs Review</option>
              <option value="planning">Planning</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-500 dark:text-[#A8B1C2]">Loading events...</div>
        ) : filteredEvents.length === 0 ? (
          <div className="p-12 text-center">
            <Cpu className="w-12 h-12 text-indigo-400 mx-auto mb-3 opacity-80" />
            <h3 className="font-display text-lg font-bold mb-1">No matching events found</h3>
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
            {filteredEvents.map((ev) => (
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
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-[#A8B1C2] mt-2">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" /> {ev.event_date} ({ev.start_time}–{ev.end_time})
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" /> {ev.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" /> {ev.guest_count} guests
                    </span>
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {formatINR(ev.budget)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to={`/events/${ev.id}/control-room`}
                    className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-[#171E30] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition"
                  >
                    Control Room
                  </Link>
                  {(ev.status === 'approved' || ev.status === 'needs_manual_review') && (
                    <Link
                      to={`/events/${ev.id}/report`}
                      className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#6366F1] hover:bg-indigo-500 text-white transition"
                    >
                      View Report
                    </Link>
                  )}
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
