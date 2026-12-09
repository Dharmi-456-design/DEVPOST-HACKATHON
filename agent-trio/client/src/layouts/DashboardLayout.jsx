import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  Sun,
  Moon,
  Cpu,
  LogOut,
  Sparkles,
  Menu,
  X,
  Calendar,
  Wallet,
  CheckSquare,
  Activity,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

export default function DashboardLayout({ children }) {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/dashboard#events', label: 'My Events', icon: Calendar },
    { to: '/create', label: 'Create Event', icon: PlusCircle },
    { to: '/create?demo=true', label: 'Interactive Demo', icon: Sparkles },
    { to: '/dashboard#pipeline', label: 'AI Control Room', icon: Activity },
    { to: '/dashboard#budget', label: 'Budget Analytics', icon: Wallet },
    { to: '/dashboard#timeline', label: 'Event Timeline', icon: CheckSquare },
  ];

  const pageTitle = location.pathname.includes('create')
    ? 'Create Event'
    : location.pathname.includes('control-room')
    ? 'AI Control Room'
    : location.pathname.includes('report')
    ? 'Event Report'
    : 'Overview';

  const SidebarContent = () => (
    <div className="flex flex-col h-full justify-between p-4">
      <div>
        <Link to="/" className="flex items-center gap-2.5 px-2 py-2 mb-6">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#6366F1] to-[#22D3EE] flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <Cpu className="w-5 h-5 text-white" />
          </div>
          <div className="leading-tight">
            <span className="font-display font-bold text-base tracking-tight block">AGENT TRIO</span>
            <span className="text-[10px] tracking-widest uppercase text-[#22D3EE] block">
              AI Event Platform
            </span>
          </div>
        </Link>

        <nav className="space-y-1.5">
          {navItems.map(({ to, label, icon: Icon }) => {
            const active =
              to === '/create?demo=true'
                ? location.pathname + location.search === to
                : location.pathname === to && !location.search.includes('demo=true');
            return (
              <Link
                key={to}
                to={to}
                onClick={() => {
                  setMobileOpen(false);
                  if (to.includes('#') && location.pathname === '/dashboard') {
                    const id = to.split('#')[1];
                    setTimeout(() => {
                      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }, 50);
                  }
                }}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                  active
                    ? 'bg-[#6366F1] text-white shadow-lg shadow-indigo-500/25'
                    : 'text-slate-600 dark:text-[#A8B1C2] hover:bg-slate-100 dark:hover:bg-[#171E30]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Profile + Theme + Logout */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
        <button
          onClick={toggleTheme}
          className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-600 dark:text-[#A8B1C2] hover:bg-slate-100 dark:hover:bg-[#171E30] transition"
        >
          <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-indigo-600" />
          )}
        </button>

        {user && (
          <div className="p-3 rounded-xl bg-slate-100 dark:bg-[#171E30] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#6366F1] to-[#22D3EE] flex items-center justify-center text-xs font-bold text-white shrink-0">
                {user.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold truncate">{user.name}</p>
                <p className="text-[10px] text-slate-500 dark:text-[#A8B1C2] truncate">{user.email}</p>
              </div>
            </div>
            <button
              onClick={() => {
                logout();
                navigate('/auth');
              }}
              title="Sign out"
              className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10 transition shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#080B14] dark:text-[#F8FAFC] flex transition-colors duration-200">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#0D1220] sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 bg-white dark:bg-[#0D1220] border-r border-slate-800 h-full">
            <SidebarContent />
          </div>
          <div className="flex-1 bg-black/60" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 border-b border-slate-200 dark:border-slate-800/80 bg-white/80 dark:bg-[#080B14]/85 backdrop-blur-md px-4 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-800"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
            <div className="text-xs sm:text-sm text-slate-500 dark:text-[#A8B1C2]">
              Agent Trio <span className="mx-1.5">/</span>{' '}
              <span className="font-semibold text-slate-900 dark:text-white">{pageTitle}</span>
            </div>
          </div>

          <Link
            to="/create"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#6366F1] hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-500/25 transition"
          >
            <PlusCircle className="w-3.5 h-3.5" /> New Event
          </Link>
        </header>

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-8">{children}</main>
      </div>
    </div>
  );
}
