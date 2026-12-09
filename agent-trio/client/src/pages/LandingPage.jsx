import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import {
  Brain,
  Hammer,
  ShieldAlert,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  CalendarClock,
  Wallet,
  Cpu,
  Zap,
  RefreshCw,
  FileText,
  Layers,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react';

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] },
  }),
};

const agents = [
  {
    name: 'Mastermind',
    role: 'Strategic Planner',
    icon: Brain,
    color: 'from-indigo-500 to-violet-500',
    glow: 'group-hover:shadow-indigo-500/25',
    desc: 'Analyses your event requirements, breaks them into prioritized tasks, identifies dependencies, and builds the execution blueprint.',
    bullets: ['Requirement decomposition', 'Task dependency mapping', 'Risk pre-screening'],
  },
  {
    name: 'Workhorse',
    role: 'Execution Specialist',
    icon: Hammer,
    color: 'from-cyan-500 to-blue-500',
    glow: 'group-hover:shadow-cyan-500/25',
    desc: 'Transforms the blueprint into a time-based schedule, realistic INR budget allocation, and actionable team checklist.',
    bullets: ['Chronological timeline', 'INR budget breakdown', 'Role-based checklist'],
  },
  {
    name: "Devil's Advocate",
    role: 'Quality Auditor',
    icon: ShieldAlert,
    color: 'from-amber-500 to-rose-500',
    glow: 'group-hover:shadow-rose-500/25',
    desc: 'Independently audits every detail for budget overruns, schedule overlaps, and safety risks—rejecting flawed plans until perfected.',
    bullets: ['Deterministic budget guard', 'Zero-overlap verification', 'Automated revision loop'],
  },
];

const workflowSteps = [
  {
    step: '01',
    title: 'Define Your Event',
    desc: 'Enter event type, date, time window, guest count, location, and maximum INR budget.',
    icon: Layers,
  },
  {
    step: '02',
    title: 'Mastermind Blueprints',
    desc: 'Mastermind decomposes your event into categorized tasks, priorities, and dependencies.',
    icon: Brain,
  },
  {
    step: '03',
    title: 'Workhorse Executes',
    desc: 'Workhorse builds the full schedule, INR budget categories, and operational checklist.',
    icon: Hammer,
  },
  {
    step: '04',
    title: "Devil's Advocate Audits",
    desc: 'Every rupee and minute is audited. If anything fails, Workhorse revises automatically.',
    icon: RefreshCw,
  },
];

const features = [
  {
    icon: Wallet,
    color: 'text-[#22D3EE]',
    title: 'Deterministic Budget Guard',
    desc: 'Backend code verifies every INR allocation so your plan never exceeds your maximum budget.',
  },
  {
    icon: CalendarClock,
    color: 'text-[#6366F1]',
    title: 'Zero-Conflict Schedules',
    desc: 'Automated overlap detection ensures every activity fits cleanly within your event window.',
  },
  {
    icon: CheckCircle2,
    color: 'text-emerald-400',
    title: 'Self-Correcting Loop',
    desc: "Devil's Advocate rejects flawed drafts and sends exact fixes back to Workhorse automatically.",
  },
  {
    icon: Zap,
    color: 'text-amber-400',
    title: 'Live SSE Control Room',
    desc: 'Watch all three AI agents collaborate in real time with live status transitions and logs.',
  },
  {
    icon: FileText,
    color: 'text-pink-400',
    title: 'One-Click PDF & Print',
    desc: 'Export a clean, judge-ready event report with budget charts, timeline, and checklist.',
  },
  {
    icon: ShieldCheck,
    color: 'text-violet-400',
    title: 'Built-in Demo Mode',
    desc: 'Demonstrate the full rejection-and-correction cycle anytime without needing an API key.',
  },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  return (
    <div className="min-h-screen bg-[#080B14] text-[#F8FAFC] overflow-x-hidden">
      {/* Navbar */}
      <header className="border-b border-slate-800/60 bg-[#080B14]/85 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <motion.div
              whileHover={{ rotate: 180 }}
              transition={{ duration: 0.4 }}
              className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#6366F1] to-[#22D3EE] flex items-center justify-center shadow-lg shadow-indigo-500/25"
            >
              <Cpu className="w-5 h-5 text-white" />
            </motion.div>
            <div className="leading-tight">
              <span className="font-display font-bold text-base tracking-tight block">AGENT TRIO</span>
              <span className="text-[10px] tracking-widest uppercase text-[#22D3EE] block">
                AI Event Platform
              </span>
            </div>
          </Link>

          {/* Centered Pill Navigation */}
          <nav className="hidden md:flex items-center gap-1 px-2 py-1.5 rounded-full bg-[#111827]/90 border border-slate-800/90 shadow-inner">
            {[
              { label: 'Agents', href: '#agents' },
              { label: 'The Loop', href: '#how-it-works' },
              { label: 'Features', href: '#features' },
              { label: 'Dashboard', to: '/dashboard' },
            ].map((item) =>
              item.to ? (
                <Link
                  key={item.label}
                  to={item.to}
                  className="px-4 py-1.5 rounded-full text-xs font-medium text-[#A8B1C2] hover:text-white hover:bg-[#171E30] transition"
                >
                  {item.label}
                </Link>
              ) : (
                <a
                  key={item.label}
                  href={item.href}
                  className="px-4 py-1.5 rounded-full text-xs font-medium text-[#A8B1C2] hover:text-white hover:bg-[#171E30] transition"
                >
                  {item.label}
                </a>
              )
            )}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            {isAuthenticated ? (
              <Link
                to="/create"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold bg-[#6366F1] hover:bg-indigo-500 text-white px-4 py-2 rounded-full transition shadow-lg shadow-indigo-500/25"
              >
                Begin <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  to="/auth"
                  className="text-xs sm:text-sm font-medium text-[#A8B1C2] hover:text-white transition px-3 py-2"
                >
                  Sign in
                </Link>
                <Link
                  to="/auth?mode=register"
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold bg-[#6366F1] hover:bg-indigo-500 text-white px-4 py-2 rounded-full transition shadow-lg shadow-indigo-500/25"
                >
                  Sign up <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-24 pb-28 px-4">
        {/* Animated Background Orbs */}
        <motion.div
          animate={{ scale: [1, 1.15, 1], opacity: [0.22, 0.35, 0.22] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-24 left-1/2 -translate-x-1/2 w-[680px] h-[420px] rounded-full bg-[#6366F1]/25 blur-[130px] pointer-events-none"
        />
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.12, 0.24, 0.12] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          className="absolute top-40 right-10 w-[340px] h-[340px] rounded-full bg-[#22D3EE]/20 blur-[120px] pointer-events-none"
        />

        <div className="max-w-6xl mx-auto text-center relative z-10">
          <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={0}>
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-300 border border-indigo-500/25 mb-6">
              <Sparkles className="w-3.5 h-3.5 text-[#22D3EE]" />
              Three AI Minds. One Perfect Event.
            </span>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={1}
            className="font-display text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.1] mb-6"
          >
            Plan Smarter. Execute Better.{' '}
            <span className="bg-gradient-to-r from-[#6366F1] via-[#818CF8] to-[#22D3EE] bg-clip-text text-transparent">
              Celebrate Perfectly.
            </span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={2}
            className="text-lg sm:text-xl text-[#A8B1C2] max-w-2xl mx-auto mb-10"
          >
            A single AI can miss its own mistakes. Agent Trio orchestrates three specialized AI
            agents that plan, build, audit, and revise your event until every rupee and minute is
            validated.
          </motion.p>

          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={3}
            className="flex flex-wrap items-center justify-center gap-4"
          >
            <Link
              to="/create"
              className="group inline-flex items-center gap-2 px-7 py-4 rounded-xl bg-[#6366F1] hover:bg-indigo-500 text-white font-semibold shadow-xl shadow-indigo-500/30 transition"
            >
              Start Planning
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              to="/create?demo=true"
              className="inline-flex items-center gap-2 px-7 py-4 rounded-xl bg-[#171E30] hover:bg-slate-800 text-white font-semibold border border-slate-700 transition"
            >
              Try Live Demo Mode
            </Link>
          </motion.div>

          {/* Animated Three-Agent Collaboration Cards */}
          <div id="agents" className="grid md:grid-cols-3 gap-6 mt-20 text-left">
            {agents.map((agent, idx) => {
              const Icon = agent.icon;
              return (
                <motion.div
                  key={agent.name}
                  variants={fadeUp}
                  initial="hidden"
                  animate="visible"
                  custom={idx + 4}
                  whileHover={{ y: -6 }}
                  className={`group glass-panel rounded-2xl p-6 hover:border-indigo-500/50 shadow-xl ${agent.glow} transition-all duration-300`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div
                      className={`w-12 h-12 rounded-xl bg-gradient-to-br ${agent.color} flex items-center justify-center shadow-lg`}
                    >
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-xs font-mono text-[#A8B1C2] px-2.5 py-1 rounded-full bg-slate-800/70 border border-slate-700">
                      Agent 0{idx + 1}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-bold mb-1">{agent.name}</h3>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#22D3EE] mb-3">
                    {agent.role}
                  </p>
                  <p className="text-sm text-[#A8B1C2] leading-relaxed mb-4">{agent.desc}</p>
                  <ul className="space-y-1.5 text-xs text-slate-300">
                    {agent.bullets.map((b) => (
                      <li key={b} className="flex items-center gap-2">
                        <ChevronRight className="w-3.5 h-3.5 text-[#6366F1]" /> {b}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-24 border-t border-slate-800/80 bg-[#111827]/35 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-16"
          >
            <span className="text-xs font-semibold uppercase tracking-widest text-[#22D3EE]">
              Orchestration Pipeline
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-bold mt-2">
              How the Three-Agent Loop Works
            </h2>
            <p className="text-[#A8B1C2] max-w-xl mx-auto mt-3 text-sm sm:text-base">
              Every event goes through a structured planning, execution, and adversarial audit cycle.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {workflowSteps.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.1 }}
                  whileHover={{ y: -4 }}
                  className="rounded-2xl p-6 bg-[#171E30]/80 border border-slate-800 hover:border-indigo-500/40 transition"
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-display text-2xl font-bold text-indigo-400/80">
                      {item.step}
                    </span>
                    <Icon className="w-5 h-5 text-[#22D3EE]" />
                  </div>
                  <h3 className="font-display font-bold text-lg mb-2">{item.title}</h3>
                  <p className="text-sm text-[#A8B1C2] leading-relaxed">{item.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section id="features" className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-16"
          >
            <span className="text-xs font-semibold uppercase tracking-widest text-[#6366F1]">
              Built for Reliability
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-bold mt-2">
              Why Agent Trio Beats Single-Prompt AI
            </h2>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, idx) => {
              const Icon = f.icon;
              return (
                <motion.div
                  key={f.title}
                  initial={{ opacity: 0, scale: 0.96 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: idx * 0.07 }}
                  whileHover={{ y: -4 }}
                  className="rounded-2xl p-6 bg-[#111827] border border-slate-800/90 hover:border-slate-700 transition"
                >
                  <Icon className={`w-7 h-7 ${f.color} mb-4`} />
                  <h4 className="font-display font-bold text-lg mb-2">{f.title}</h4>
                  <p className="text-sm text-[#A8B1C2] leading-relaxed">{f.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final CTA Banner */}
      <section className="py-20 px-4">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
          className="max-w-5xl mx-auto rounded-3xl p-10 sm:p-14 bg-gradient-to-br from-[#171E30] via-[#111827] to-[#080B14] border border-indigo-500/30 text-center relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(99,102,241,0.18),_transparent_65%)] pointer-events-none" />
          <div className="relative z-10">
            <h2 className="font-display text-3xl sm:text-4xl font-bold mb-4">
              Ready to Watch Three AI Agents Plan Your Event?
            </h2>
            <p className="text-[#A8B1C2] max-w-xl mx-auto mb-8">
              Launch the AI Agent Control Room in seconds—use your Gemini API key or try our
              built-in Demo Mode.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                to="/create"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-[#6366F1] hover:bg-indigo-500 text-white font-semibold shadow-xl shadow-indigo-500/25 transition"
              >
                Start Planning Now <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-[#080B14] hover:bg-slate-900 text-white font-semibold border border-slate-700 transition"
              >
                Open Dashboard
              </Link>
            </div>
          </div>
        </motion.div>
      </section>

      <footer className="border-t border-slate-800/80 py-8 text-center text-sm text-[#A8B1C2]">
        Agent Trio — AI Event Planner • Built with React, Express, Gemini AI &amp; Supabase
      </footer>
    </div>
  );
}
