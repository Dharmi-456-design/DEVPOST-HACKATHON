import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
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
} from 'lucide-react';

const agents = [
  {
    name: 'Mastermind',
    role: 'Strategic Planner',
    icon: Brain,
    color: 'from-indigo-500 to-violet-500',
    desc: 'Analyses your event requirements, breaks them into prioritized tasks, identifies dependencies, and builds the execution blueprint.',
  },
  {
    name: 'Workhorse',
    role: 'Execution Specialist',
    icon: Hammer,
    color: 'from-cyan-500 to-blue-500',
    desc: 'Transforms the blueprint into a time-based schedule, realistic INR budget allocation, and actionable team checklist.',
  },
  {
    name: "Devil's Advocate",
    role: 'Quality Auditor',
    icon: ShieldAlert,
    color: 'from-amber-500 to-rose-500',
    desc: 'Independently audits every detail for budget overruns, schedule overlaps, and safety risks—rejecting flawed plans until perfected.',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#080B14] text-[#F8FAFC]">
      {/* Navbar */}
      <header className="border-b border-slate-800/80 bg-[#080B14]/85 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#6366F1] to-[#22D3EE] flex items-center justify-center">
              <Cpu className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-lg tracking-tight">AGENT TRIO</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/dashboard"
              className="text-sm font-medium text-[#A8B1C2] hover:text-white transition px-3 py-2"
            >
              Dashboard
            </Link>
            <Link
              to="/create"
              className="text-sm font-semibold bg-[#6366F1] hover:bg-indigo-500 text-white px-4 py-2 rounded-lg transition shadow-lg shadow-indigo-500/25"
            >
              Start Planning
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden pt-20 pb-24 px-4">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(99,102,241,0.18),_transparent_55%)] pointer-events-none" />
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-300 border border-indigo-500/25 mb-6">
              <Sparkles className="w-3.5 h-3.5 text-[#22D3EE]" />
              Three AI Minds. One Perfect Event.
            </span>
            <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-tight leading-tight mb-6">
              Plan Smarter. Execute Better.{' '}
              <span className="bg-gradient-to-r from-[#6366F1] to-[#22D3EE] bg-clip-text text-transparent">
                Celebrate Perfectly.
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-[#A8B1C2] max-w-2xl mx-auto mb-10">
              A single AI can miss its own mistakes. Agent Trio orchestrates three specialized AI
              agents that plan, build, audit, and revise your event until every rupee and minute is
              validated.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/create"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#6366F1] hover:bg-indigo-500 text-white font-semibold shadow-xl shadow-indigo-500/30 transition"
              >
                Start Planning <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/create?demo=true"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#171E30] hover:bg-slate-800 text-white font-semibold border border-slate-700 transition"
              >
                Try Live Demo Mode
              </Link>
            </div>
          </motion.div>

          {/* Animated Three-Agent Collaboration Cards */}
          <div className="grid md:grid-cols-3 gap-6 mt-20 text-left">
            {agents.map((agent, idx) => {
              const Icon = agent.icon;
              return (
                <motion.div
                  key={agent.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 * idx, duration: 0.45 }}
                  className="glass-panel rounded-2xl p-6 hover:border-indigo-500/50 transition"
                >
                  <div
                    className={`w-12 h-12 rounded-xl bg-gradient-to-br ${agent.color} flex items-center justify-center mb-4 shadow-lg`}
                  >
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="font-display text-xl font-bold mb-1">{agent.name}</h3>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#22D3EE] mb-3">
                    {agent.role}
                  </p>
                  <p className="text-sm text-[#A8B1C2] leading-relaxed">{agent.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="py-16 border-t border-slate-800/80 bg-[#111827]/40 px-4">
        <div className="max-w-6xl mx-auto grid sm:grid-cols-3 gap-8">
          <div className="flex gap-4">
            <Wallet className="w-6 h-6 text-[#22D3EE] shrink-0 mt-1" />
            <div>
              <h4 className="font-display font-bold mb-1">Deterministic Budget Guard</h4>
              <p className="text-sm text-[#A8B1C2]">
                Backend code verifies every INR allocation so your plan never exceeds your maximum budget.
              </p>
            </div>
          </div>
          <div className="flex gap-4">
            <CalendarClock className="w-6 h-6 text-[#6366F1] shrink-0 mt-1" />
            <div>
              <h4 className="font-display font-bold mb-1">Zero-Conflict Schedules</h4>
              <p className="text-sm text-[#A8B1C2]">
                Automated overlap detection ensures every activity fits cleanly within your event window.
              </p>
            </div>
          </div>
          <div className="flex gap-4">
            <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-1" />
            <div>
              <h4 className="font-display font-bold mb-1">Self-Correcting Loop</h4>
              <p className="text-sm text-[#A8B1C2]">
                Devil&apos;s Advocate rejects flawed drafts and sends exact fixes back to Workhorse automatically.
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-800/80 py-8 text-center text-sm text-[#A8B1C2]">
        Agent Trio — AI Event Planner • Built with React, Express, Gemini AI &amp; Supabase
      </footer>
    </div>
  );
}
