import { useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Brain,
  Hammer,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Loader2,
  Play,
  FileText,
  RefreshCw,
  AlertTriangle,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { eventApi, streamGeneratePlan } from '../services/api';

const AGENT_META = {
  mastermind: {
    title: 'MASTERMIND',
    role: 'Strategic Planner',
    icon: Brain,
    color: 'from-indigo-500 to-violet-500',
    tasks: ['Analyse requirements', 'Break event into tasks', 'Assign priorities', 'Create blueprint'],
  },
  workhorse: {
    title: 'WORKHORSE',
    role: 'Execution Specialist',
    icon: Hammer,
    color: 'from-cyan-500 to-blue-500',
    tasks: ['Generate schedule', 'Calculate INR budget', 'Create checklist', 'Revise on feedback'],
  },
  devils_advocate: {
    title: "DEVIL'S ADVOCATE",
    role: 'Quality Auditor',
    icon: ShieldAlert,
    color: 'from-amber-500 to-rose-500',
    tasks: ['Audit total budget', 'Detect time conflicts', 'Verify guest capacity', 'Approve or reject'],
  },
};

function StatusBadge({ status }) {
  const styles = {
    waiting: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
    planning: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30',
    executing: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30',
    reviewing: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    completed: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    approved: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    rejected: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
    failed: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
  };
  const isSpinning = ['planning', 'executing', 'reviewing'].includes(status);

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border font-semibold capitalize ${styles[status] || styles.waiting}`}>
      {isSpinning && <Loader2 className="w-3 h-3 animate-spin" />}
      {status === 'approved' || status === 'completed' ? <CheckCircle2 className="w-3 h-3" /> : null}
      {status === 'rejected' || status === 'failed' ? <XCircle className="w-3 h-3" /> : null}
      {status}
    </span>
  );
}

export default function ControlRoomPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const [event, setEvent] = useState(null);
  const [logs, setLogs] = useState([]);
  const [agentStates, setAgentStates] = useState({
    mastermind: { status: 'waiting', message: 'Waiting to start...' },
    workhorse: { status: 'waiting', message: 'Waiting for blueprint...' },
    devils_advocate: { status: 'waiting', message: 'Waiting for plan...' },
  });
  const [revisionCount, setRevisionCount] = useState(0);
  const [running, setRunning] = useState(false);
  const [finalStatus, setFinalStatus] = useState(null);
  const [error, setError] = useState('');
  const [isDemo, setIsDemo] = useState(searchParams.get('demo') === 'true');
  const startedRef = useRef(false);

  const applyLogsToState = (logList) => {
    const next = {
      mastermind: { status: 'waiting', message: 'Waiting to start...' },
      workhorse: { status: 'waiting', message: 'Waiting for blueprint...' },
      devils_advocate: { status: 'waiting', message: 'Waiting for plan...' },
    };
    let maxRev = 0;
    logList.forEach((l) => {
      if (next[l.agent_name]) {
        next[l.agent_name] = { status: l.status, message: l.message };
      }
      if (l.revision_number > maxRev) maxRev = l.revision_number;
    });
    setAgentStates(next);
    setRevisionCount(maxRev);
  };

  const startOrchestration = async (demoFlag) => {
    setRunning(true);
    setError('');
    setFinalStatus(null);
    setLogs([]);
    setAgentStates({
      mastermind: { status: 'waiting', message: 'Initializing...' },
      workhorse: { status: 'waiting', message: 'Waiting for blueprint...' },
      devils_advocate: { status: 'waiting', message: 'Waiting for plan...' },
    });

    await streamGeneratePlan(id, {
      demo: demoFlag,
      onMessage: (msg) => {
        if (msg.isDemo !== undefined) setIsDemo(msg.isDemo);
        if (msg.type === 'agent_update' && msg.log) {
          setLogs((prev) => {
            const updated = [...prev, msg.log];
            applyLogsToState(updated);
            return updated;
          });
        } else if (msg.type === 'complete') {
          setFinalStatus(msg.validationStatus);
          setRunning(false);
        } else if (msg.type === 'error') {
          setError(msg.message || 'Orchestration failed');
          setRunning(false);
        }
      },
      onError: (err) => {
        setError(err.message || 'Connection error during orchestration');
        setRunning(false);
      },
    });
  };

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const [evRes, logsRes] = await Promise.all([eventApi.get(id), eventApi.getAgents(id)]);
        if (!mounted) return;
        const ev = evRes.data;
        setEvent(ev);
        if (ev.is_demo) setIsDemo(true);

        const existingLogs = logsRes.data || [];
        if (existingLogs.length > 0) {
          setLogs(existingLogs);
          applyLogsToState(existingLogs);
          if (ev.status === 'approved' || ev.status === 'needs_manual_review') {
            setFinalStatus(ev.status);
          }
        } else if (searchParams.get('autostart') === 'true' && !startedRef.current) {
          startedRef.current = true;
          startOrchestration(searchParams.get('demo') === 'true' || ev.is_demo);
        }
      } catch (err) {
        if (mounted) setError(err.response?.data?.error || 'Failed to load event');
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [id]);

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="font-display text-2xl sm:text-3xl font-bold">AI Agent Control Room</h1>
            {isDemo && (
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                Simulated Demo Mode
              </span>
            )}
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
              Revisions: {revisionCount} / 3
            </span>
          </div>
          {event && (
            <p className="text-sm text-slate-500 dark:text-[#A8B1C2] mt-1">
              {event.event_name} • {event.event_date} ({event.start_time}–{event.end_time}) • {event.guest_count} guests
            </p>
          )}
        </div>

        <div className="flex items-center gap-3">
          {!running && (
            <button
              onClick={() => startOrchestration(isDemo)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#171E30] hover:bg-slate-800 text-white text-sm font-semibold border border-slate-700 transition"
            >
              {logs.length > 0 ? <RefreshCw className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {logs.length > 0 ? 'Re-run Agents' : 'Start Agents'}
            </button>
          )}
          {finalStatus && (
            <Link
              to={`/events/${id}/report`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#6366F1] hover:bg-indigo-500 text-white text-sm font-semibold shadow-lg shadow-indigo-500/25 transition"
            >
              <FileText className="w-4 h-4" /> View Final Event Report
            </Link>
          )}
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-center gap-2 text-sm">
          <AlertTriangle className="w-4 h-4 shrink-0" /> {error}
        </div>
      )}

      {/* Animated Agent Handoff Pipeline */}
      <div className="mb-6 p-4 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 overflow-x-auto">
        <div className="flex items-center gap-2 shrink-0">
          <span className={`w-2.5 h-2.5 rounded-full ${agentStates.mastermind.status === 'planning' ? 'bg-indigo-400 animate-ping' : 'bg-indigo-500'}`} />
          <span className="text-xs font-bold uppercase tracking-wider">1. Mastermind</span>
        </div>
        <div className="flex-1 h-0.5 bg-gradient-to-r from-indigo-500 to-cyan-500 min-w-[32px] opacity-60" />
        <div className="flex items-center gap-2 shrink-0">
          <span className={`w-2.5 h-2.5 rounded-full ${agentStates.workhorse.status === 'executing' ? 'bg-cyan-400 animate-ping' : 'bg-cyan-500'}`} />
          <span className="text-xs font-bold uppercase tracking-wider">2. Workhorse</span>
        </div>
        <div className="flex-1 h-0.5 bg-gradient-to-r from-cyan-500 to-amber-500 min-w-[32px] opacity-60" />
        <div className="flex items-center gap-2 shrink-0">
          <span className={`w-2.5 h-2.5 rounded-full ${agentStates.devils_advocate.status === 'reviewing' ? 'bg-amber-400 animate-ping' : agentStates.devils_advocate.status === 'approved' ? 'bg-emerald-400' : 'bg-amber-500'}`} />
          <span className="text-xs font-bold uppercase tracking-wider">3. Devil&apos;s Advocate</span>
        </div>
      </div>

      {/* Three Agent Cards */}
      <div className="grid md:grid-cols-3 gap-5 mb-8">
        {Object.entries(AGENT_META).map(([key, meta]) => {
          const Icon = meta.icon;
          const state = agentStates[key];
          return (
            <motion.div
              key={key}
              layout
              className="rounded-2xl p-6 bg-white dark:bg-[#171E30] border border-slate-200 dark:border-slate-800 shadow-lg flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-4">
                  <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${meta.color} flex items-center justify-center shadow-md`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <StatusBadge status={state.status} />
                </div>
                <h2 className="font-display font-bold text-lg">{meta.title}</h2>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#22D3EE] mb-3">{meta.role}</p>
                <p className="text-sm text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-[#080B14]/70 rounded-xl p-3 border border-slate-200 dark:border-slate-800 min-h-[64px]">
                  {state.message}
                </p>
              </div>
              <ul className="mt-4 space-y-1.5 text-xs text-slate-500 dark:text-[#A8B1C2]">
                {meta.tasks.map((t) => (
                  <li key={t} className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" /> {t}
                  </li>
                ))}
              </ul>
            </motion.div>
          );
        })}
      </div>

      {/* Live Agent Activity Timeline */}
      <div className="rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h3 className="font-display font-bold text-lg">Agent Collaboration &amp; Audit Timeline</h3>
          {running && (
            <span className="text-xs text-cyan-400 flex items-center gap-1.5">
              <Loader2 className="w-3.5 h-3.5 animate-spin" /> Live Execution
            </span>
          )}
        </div>
        <div className="p-6 space-y-3 max-h-[420px] overflow-y-auto">
          {logs.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-[#A8B1C2] text-center py-8">
              Click &quot;Start Agents&quot; to begin multi-agent orchestration.
            </p>
          ) : (
            logs.map((log, i) => (
              <div
                key={log.id || i}
                className="p-4 rounded-xl bg-slate-50 dark:bg-[#171E30]/70 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#6366F1]">
                      {log.agent_name.replace('_', ' ')}
                    </span>
                    <StatusBadge status={log.status} />
                    {log.revision_number > 0 && (
                      <span className="text-xs text-slate-400">Rev #{log.revision_number}</span>
                    )}
                  </div>
                  <p className="text-sm">{log.message}</p>
                  {log.feedback && (
                    <p className="text-xs text-amber-400 mt-1">Feedback: {log.feedback}</p>
                  )}
                </div>
                <span className="text-xs text-slate-400 shrink-0">
                  {new Date(log.created_at).toLocaleTimeString()}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
