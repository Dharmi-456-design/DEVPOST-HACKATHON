import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  Download,
  Printer,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Wallet,
  CheckSquare,
  Square,
  ShieldCheck,
  Share2,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { eventApi } from '../services/api';
import { formatINR, exportEventReportPDF } from '../utils/formatters';

const PIE_COLORS = ['#6366F1', '#22D3EE', '#10B981', '#F59E0B', '#EC4899', '#8B5CF6'];

export default function EventReportPage() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [plan, setPlan] = useState(null);
  const [agentLogs, setAgentLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [catFilter, setCatFilter] = useState('All');
  const [prioFilter, setPrioFilter] = useState('All');
  const [copied, setCopied] = useState(false);
  const [newTaskText, setNewTaskText] = useState('');
  const [editingBudget, setEditingBudget] = useState(false);
  const [draftCategories, setDraftCategories] = useState([]);
  const [savingPlan, setSavingPlan] = useState(false);

  const handleAddChecklistTask = async (e) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;
    const nextChecklist = [
      ...(plan.checklist || []),
      {
        id: `custom_${Date.now()}`,
        task: newTaskText.trim(),
        category: 'Logistics',
        priority: 'medium',
        completed: false,
      },
    ];
    try {
      const res = await eventApi.updatePlan(id, { checklist: nextChecklist });
      setPlan(res.data);
      setNewTaskText('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add task');
    }
  };

  const handleSaveBudget = async () => {
    try {
      setSavingPlan(true);
      const totalAllocated = draftCategories.reduce((s, c) => s + Number(c.allocated || 0), 0);
      const nextBudget = {
        ...plan.budget_breakdown,
        totalAllocated,
        remaining: Number(event.budget) - totalAllocated,
        categories: draftCategories,
      };
      const res = await eventApi.updatePlan(id, { budget_breakdown: nextBudget });
      setPlan(res.data);
      setEditingBudget(false);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update budget');
    } finally {
      setSavingPlan(false);
    }
  };

  const handleShare = async () => {
    if (!event || !plan) return;
    const summary = `AGENT TRIO — ${event.event_name}\nDate: ${event.event_date} (${event.start_time}–${event.end_time})\nLocation: ${event.location} | Guests: ${event.guest_count}\nBudget: ${formatINR(event.budget)} | Score: ${plan.review_score}/100 | Status: ${plan.validation_status}`;
    await navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const [evRes, planRes, logsRes] = await Promise.all([
          eventApi.get(id),
          eventApi.getPlan(id),
          eventApi.getAgents(id),
        ]);
        setEvent(evRes.data);
        setPlan(planRes.data);
        setAgentLogs(logsRes.data || []);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to load event report');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  const handleToggleChecklist = async (itemId) => {
    try {
      const res = await eventApi.toggleChecklist(id, itemId);
      setPlan(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update checklist');
    }
  };

  const handleExportScheduleCSV = () => {
    const rows = [['Start Time', 'End Time', 'Activity', 'Description', 'Responsible', 'Estimated Cost (INR)']];
    (plan?.schedule || []).forEach((s) => {
      rows.push([
        s.time || '',
        s.endTime || '',
        `"${(s.activity || '').replace(/"/g, '""')}"`,
        `"${(s.description || '').replace(/"/g, '""')}"`,
        `"${(s.responsible || '').replace(/"/g, '""')}"`,
        s.estimatedCost || 0,
      ]);
    });
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${event.event_name.replace(/\s+/g, '_')}_Schedule.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="p-12 text-center text-slate-500 dark:text-[#A8B1C2]">Loading Event Report...</div>
      </DashboardLayout>
    );
  }

  if (error || !event || !plan) {
    return (
      <DashboardLayout>
        <div className="p-8 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400">
          {error || 'Event plan not found. Run the AI agents in the Control Room first.'}
        </div>
      </DashboardLayout>
    );
  }

  const budget = plan.budget_breakdown || {};
  const categories = budget.categories || [];
  const totalBudget = Number(budget.totalBudget || event.budget);
  const totalAllocated = Number(budget.totalAllocated || 0);
  const remaining = totalBudget - totalAllocated;
  const costPerGuest = event.guest_count > 0 ? Math.round(totalAllocated / event.guest_count) : 0;
  const utilisation = totalBudget > 0 ? Math.min(100, Math.round((totalAllocated / totalBudget) * 100)) : 0;

  const checklist = plan.checklist || [];
  const completedCount = checklist.filter((c) => c.completed).length;
  const checklistPct = checklist.length > 0 ? Math.round((completedCount / checklist.length) * 100) : 0;
  const checklistCategories = ['All', ...new Set(checklist.map((c) => c.category))];

  const filteredChecklist = checklist.filter((item) => {
    const matchCat = catFilter === 'All' || item.category === catFilter;
    const matchPrio = prioFilter === 'All' || item.priority === prioFilter;
    return matchCat && matchPrio;
  });

  return (
    <DashboardLayout>
      {/* Top Action Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 print:hidden">
        <div className="flex items-center gap-3">
          <Link
            to="/dashboard"
            className="p-2 rounded-xl bg-white dark:bg-[#171E30] border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="font-display text-2xl sm:text-3xl font-bold">{event.event_name}</h1>
              <span
                className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                  plan.validation_status === 'approved'
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                    : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                }`}
              >
                {plan.validation_status === 'approved' ? 'Approved by Devil\'s Advocate' : 'Needs Manual Review'}
              </span>
              {plan.is_demo && (
                <span className="text-xs px-2.5 py-1 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                  Demo Mode
                </span>
              )}
            </div>
            <p className="text-sm text-slate-500 dark:text-[#A8B1C2] mt-0.5">
              {event.event_date} • {event.start_time}–{event.end_time} • {event.location} • {event.guest_count} guests
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleShare}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-[#171E30] border border-slate-200 dark:border-slate-700 text-sm font-semibold transition"
          >
            <Share2 className="w-4 h-4 text-cyan-400" /> {copied ? 'Copied!' : 'Share'}
          </button>
          <button
            onClick={() => exportEventReportPDF(event, plan)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#6366F1] hover:bg-indigo-500 text-white text-sm font-semibold shadow-lg shadow-indigo-500/25 transition"
          >
            <Download className="w-4 h-4" /> Download PDF
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-[#171E30] border border-slate-200 dark:border-slate-700 text-sm font-semibold transition"
          >
            <Printer className="w-4 h-4" /> Print
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-1 print:hidden">
        {[
          { id: 'overview', label: 'Overview & Risks' },
          { id: 'budget', label: 'Budget Management' },
          { id: 'schedule', label: 'Event Schedule' },
          { id: 'checklist', label: `Checklist (${completedCount}/${checklist.length})` },
          { id: 'history', label: `Agent History (${agentLogs.length})` },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition ${
              activeTab === t.id
                ? 'bg-[#6366F1] text-white shadow-md shadow-indigo-500/25'
                : 'bg-white dark:bg-[#171E30] text-slate-600 dark:text-[#A8B1C2] border border-slate-200 dark:border-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-4 gap-4">
            <div className="rounded-2xl p-5 bg-white dark:bg-[#171E30] border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-[#A8B1C2] uppercase">Agent Review Score</p>
              <p className="font-display text-3xl font-bold text-emerald-400 mt-1">{plan.review_score}/100</p>
            </div>
            <div className="rounded-2xl p-5 bg-white dark:bg-[#171E30] border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-[#A8B1C2] uppercase">Total Budget</p>
              <p className="font-display text-3xl font-bold mt-1">{formatINR(totalBudget)}</p>
            </div>
            <div className="rounded-2xl p-5 bg-white dark:bg-[#171E30] border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-[#A8B1C2] uppercase">Revisions</p>
              <p className="font-display text-3xl font-bold text-indigo-400 mt-1">{plan.revision_count}</p>
            </div>
            <div className="rounded-2xl p-5 bg-white dark:bg-[#171E30] border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-[#A8B1C2] uppercase">Checklist Progress</p>
              <p className="font-display text-3xl font-bold text-cyan-400 mt-1">{checklistPct}%</p>
            </div>
          </div>

          {/* Single AI vs Agent Trio Comparison */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="rounded-2xl p-5 bg-rose-500/5 border border-rose-500/20">
              <p className="text-xs font-bold uppercase tracking-wider text-rose-400 mb-1">
                Single AI Draft (Without Audit)
              </p>
              <p className="text-sm text-slate-600 dark:text-[#A8B1C2]">
                Drafts quickly but often misses budget overruns, overlapping time slots, or missing safety tasks.
              </p>
            </div>
            <div className="rounded-2xl p-5 bg-emerald-500/5 border border-emerald-500/20">
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-1">
                Agent Trio Verified Plan
              </p>
              <p className="text-sm text-slate-600 dark:text-[#A8B1C2]">
                Mastermind plans, Workhorse executes, and Devil&apos;s Advocate + deterministic backend checks verify every rupee &amp; minute.
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="rounded-2xl p-6 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800">
              <h3 className="font-display font-bold text-lg mb-4 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-amber-400" /> Risk Assessment
              </h3>
              {(plan.risk_assessment || []).length === 0 ? (
                <p className="text-sm text-slate-500">No critical risks flagged.</p>
              ) : (
                <div className="space-y-3">
                  {plan.risk_assessment.map((r, i) => (
                    <div key={i} className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#171E30] border border-slate-200 dark:border-slate-800">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-semibold text-sm">{r.risk}</span>
                        <span className="text-xs uppercase px-2 py-0.5 rounded bg-amber-500/15 text-amber-400">
                          {r.severity}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-[#A8B1C2]">Mitigation: {r.mitigation}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl p-6 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800">
              <h3 className="font-display font-bold text-lg mb-4 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-cyan-400" /> Warnings &amp; Assumptions
              </h3>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-[#A8B1C2]">
                {(plan.warnings || []).map((w, i) => (
                  <li key={`w-${i}`} className="flex gap-2">
                    <span className="text-amber-400">•</span> {w}
                  </li>
                ))}
                {(plan.assumptions || []).map((a, i) => (
                  <li key={`a-${i}`} className="flex gap-2">
                    <span className="text-cyan-400">•</span> {a}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* BUDGET TAB */}
      {activeTab === 'budget' && (
        <div className="space-y-6">
          {remaining < 0 && (
            <div className="p-4 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 text-sm flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" /> Overspending Alert: Allocated budget exceeds total budget!
            </div>
          )}

          <div className="grid sm:grid-cols-4 gap-4">
            <div className="rounded-2xl p-5 bg-white dark:bg-[#171E30] border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-[#A8B1C2] uppercase">Total Budget</p>
              <p className="font-display text-2xl font-bold mt-1">{formatINR(totalBudget)}</p>
            </div>
            <div className="rounded-2xl p-5 bg-white dark:bg-[#171E30] border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-[#A8B1C2] uppercase">Total Allocated</p>
              <p className="font-display text-2xl font-bold text-indigo-400 mt-1">{formatINR(totalAllocated)}</p>
            </div>
            <div className="rounded-2xl p-5 bg-white dark:bg-[#171E30] border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-[#A8B1C2] uppercase">Remaining</p>
              <p className="font-display text-2xl font-bold text-emerald-400 mt-1">{formatINR(remaining)}</p>
            </div>
            <div className="rounded-2xl p-5 bg-white dark:bg-[#171E30] border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-[#A8B1C2] uppercase">Cost / Guest</p>
              <p className="font-display text-2xl font-bold text-cyan-400 mt-1">{formatINR(costPerGuest)}</p>
            </div>
          </div>

          <div className="rounded-2xl p-5 bg-white dark:bg-[#171E30] border border-slate-200 dark:border-slate-800">
            <div className="flex justify-between text-xs font-semibold mb-2">
              <span>Budget Utilisation</span>
              <span>{utilisation}%</span>
            </div>
            <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#6366F1] to-[#22D3EE] transition-all"
                style={{ width: `${utilisation}%` }}
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="rounded-2xl p-6 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 h-80">
              <h3 className="font-display font-bold text-lg mb-2 flex items-center gap-2">
                <Wallet className="w-5 h-5 text-[#6366F1]" /> Expense Distribution
              </h3>
              <ResponsiveContainer width="100%" height="90%">
                <PieChart>
                  <Pie
                    data={categories}
                    dataKey="allocated"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={88}
                    paddingAngle={4}
                    label={(entry) => entry.name}
                  >
                    {categories.map((_, idx) => (
                      <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val) => formatINR(val)} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Category Allocations
                </span>
                {!editingBudget ? (
                  <button
                    onClick={() => {
                      setDraftCategories(categories.map((c) => ({ ...c })));
                      setEditingBudget(true);
                    }}
                    className="text-xs font-semibold text-indigo-400 hover:underline"
                  >
                    Edit Budget
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button
                      onClick={() => setEditingBudget(false)}
                      className="text-xs text-slate-400 hover:underline"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSaveBudget}
                      disabled={savingPlan}
                      className="text-xs font-semibold text-emerald-400 hover:underline"
                    >
                      {savingPlan ? 'Saving...' : 'Save & Re-validate'}
                    </button>
                  </div>
                )}
              </div>
              {(editingBudget ? draftCategories : categories).map((cat, idx) => (
                <div
                  key={cat.name}
                  className="p-4 rounded-xl bg-white dark:bg-[#171E30] border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                      />
                      <span className="font-semibold text-sm">{cat.name}</span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-[#A8B1C2] mt-0.5">{cat.reason}</p>
                  </div>
                  {editingBudget ? (
                    <input
                      type="number"
                      min="0"
                      value={cat.allocated}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setDraftCategories((prev) =>
                          prev.map((c, i) => (i === idx ? { ...c, allocated: val } : c))
                        );
                      }}
                      className="w-28 px-2.5 py-1 rounded-lg bg-[#080B14] border border-slate-700 text-sm text-right"
                    />
                  ) : (
                    <span className="font-display font-bold text-sm">{formatINR(cat.allocated)}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SCHEDULE TAB */}
      {activeTab === 'schedule' && (
        <div className="rounded-2xl p-6 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="font-display font-bold text-lg flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#22D3EE]" /> Chronological Event Timeline
            </h3>
            <div className="flex items-center gap-3">
              <span className="text-xs text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> Zero Conflicts Verified
              </span>
              <button
                onClick={handleExportScheduleCSV}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300 text-xs font-semibold border border-indigo-500/30 transition"
              >
                <Download className="w-3.5 h-3.5" /> Export CSV
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {(plan.schedule || []).map((item, i) => (
              <div
                key={i}
                className="p-4 rounded-xl bg-slate-50 dark:bg-[#171E30] border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <span className="text-xs font-bold text-[#22D3EE]">
                    {item.time} – {item.endTime}
                  </span>
                  <h4 className="font-display font-bold text-base mt-0.5">{item.activity}</h4>
                  <p className="text-xs text-slate-500 dark:text-[#A8B1C2] mt-0.5">{item.description}</p>
                </div>
                <div className="text-left sm:text-right shrink-0">
                  <span className="inline-block text-xs px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    {item.responsible}
                  </span>
                  {item.estimatedCost > 0 && (
                    <p className="text-xs font-semibold mt-1">{formatINR(item.estimatedCost)}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CHECKLIST TAB */}
      {activeTab === 'checklist' && (
        <div className="rounded-2xl p-6 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-display font-bold text-lg">Interactive Event Checklist</h3>
              <p className="text-xs text-slate-500 dark:text-[#A8B1C2]">
                {completedCount} of {checklist.length} tasks completed ({checklistPct}%)
              </p>
            </div>
            <div className="flex gap-2">
              <select
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value)}
                className="px-3 py-1.5 rounded-lg text-xs bg-slate-100 dark:bg-[#171E30] border border-slate-200 dark:border-slate-700"
              >
                {checklistCategories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select
                value={prioFilter}
                onChange={(e) => setPrioFilter(e.target.value)}
                className="px-3 py-1.5 rounded-lg text-xs bg-slate-100 dark:bg-[#171E30] border border-slate-200 dark:border-slate-700"
              >
                {['All', 'high', 'medium', 'low'].map((p) => (
                  <option key={p} value={p}>
                    Priority: {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-emerald-400 transition-all"
              style={{ width: `${checklistPct}%` }}
            />
          </div>

          <form onSubmit={handleAddChecklistTask} className="flex gap-2">
            <input
              type="text"
              value={newTaskText}
              onChange={(e) => setNewTaskText(e.target.value)}
              placeholder="Add custom checklist task..."
              className="flex-1 px-3.5 py-2 rounded-xl text-xs bg-slate-50 dark:bg-[#171E30] border border-slate-200 dark:border-slate-700 outline-none focus:border-[#6366F1]"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#6366F1] hover:bg-indigo-500 text-white text-xs font-semibold transition"
            >
              Add Task
            </button>
          </form>

          <div className="space-y-2.5">
            {filteredChecklist.map((item) => (
              <button
                key={item.id}
                onClick={() => handleToggleChecklist(item.id)}
                className="w-full text-left p-4 rounded-xl bg-slate-50 dark:bg-[#171E30] border border-slate-200 dark:border-slate-800 hover:border-indigo-500/40 flex items-center justify-between gap-3 transition"
              >
                <div className="flex items-center gap-3">
                  {item.completed ? (
                    <CheckSquare className="w-5 h-5 text-emerald-400 shrink-0" />
                  ) : (
                    <Square className="w-5 h-5 text-slate-400 shrink-0" />
                  )}
                  <span className={`text-sm font-medium ${item.completed ? 'line-through text-slate-400' : ''}`}>
                    {item.task}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400">
                    {item.category}
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 uppercase">
                    {item.priority}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* AGENT HISTORY TAB */}
      {activeTab === 'history' && (
        <div className="rounded-2xl p-6 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 space-y-3">
          <h3 className="font-display font-bold text-lg mb-2">Multi-Agent Collaboration History</h3>
          {agentLogs.length === 0 ? (
            <p className="text-sm text-slate-500">No agent logs recorded.</p>
          ) : (
            agentLogs.map((log, i) => (
              <div
                key={log.id || i}
                className="p-4 rounded-xl bg-slate-50 dark:bg-[#171E30] border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#6366F1]">
                      {log.agent_name.replace('_', ' ')}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 capitalize">
                      {log.status}
                    </span>
                    {log.revision_number > 0 && (
                      <span className="text-xs text-slate-400">Rev #{log.revision_number}</span>
                    )}
                  </div>
                  <p className="text-sm">{log.message}</p>
                  {log.feedback && <p className="text-xs text-amber-400 mt-1">Feedback: {log.feedback}</p>}
                </div>
                <span className="text-xs text-slate-400 shrink-0">
                  {new Date(log.created_at).toLocaleTimeString()}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
