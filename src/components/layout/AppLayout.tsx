import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { PageTransition } from '@/components/ui/PageTransition';
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  Download,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  Moon,
  Network,
  Settings,
  ShieldCheck,
  Star,
  Sun,
  User as UserIcon,
  X,
  Zap,
} from 'lucide-react';
import { appCheck, firebaseReady } from '@/config/firebase';
import { ENV } from '@/config/environment';
import { useInactivity } from '@/hooks/useInactivity';
import { useVault } from '@/hooks/useVault';
import { useAuth } from '@/state/AuthContext';
import { useTheme } from '@/state/ThemeContext';
import { useToast } from '@/components/feedback/ToastContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'Main' },
  { to: '/passwords', label: 'Passwords', icon: KeyRound, group: 'Main', badge: true },
  { to: '/favorites', label: 'Favorites', icon: Star, group: 'Main' },
  { to: '/linked', label: 'Linked Map', icon: Network, group: 'Main' },
  { to: '/generator', label: 'Generator', icon: Zap, group: 'Main' },
  { to: '/activity', label: 'Activity Log', icon: Activity, group: 'System' },
  { to: '/backup', label: 'Backup', icon: Download, group: 'System' },
  { to: '/settings', label: 'Settings', icon: Settings, group: 'System' },
] as const;

export function AppLayout({ children }: { children?: ReactNode }) {
  const { user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { passwords, settings, vaultLocked, lockVault } = useVault();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const handleLock = () => {
    lockVault();
    toast('Vault locked & memory wiped', 'info');
    navigate('/unlock');
  };

  const secondsLeft = useInactivity(settings.autolock, !vaultLocked, handleLock);

  useEffect(() => {
    if (secondsLeft === 30) {
      toast('Auto-lock in 30 seconds', 'warn');
    }
  }, [secondsLeft, toast]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key.toLowerCase() === 'l') {
        e.preventDefault();
        handleLock();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleSignOut = async () => {
    lockVault();
    await signOut();
    toast('Signed out securely', 'info');
    navigate('/login');
  };

  const progressPct = Math.max(0, Math.min(100, (secondsLeft / Math.max(1, settings.autolock)) * 100));
  const appCheckLabel = !firebaseReady || !appCheck
    ? 'APP CHECK OFF'
    : ENV.isLocalhost
      ? 'APP CHECK (DEBUG)'
      : 'APP CHECK';

  const renderNavLinks = (isCollapsed: boolean, onNavigate?: () => void) => (
    <nav className="flex-1 space-y-1 overflow-y-auto overflow-x-hidden">
      {(['Main', 'System'] as const).map((group) => (
        <div key={group} className="mb-4">
          {!isCollapsed && (
            <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--t4)] px-3 py-1.5">
              {group}
            </div>
          )}
          {NAV_ITEMS.filter((i) => i.group === group).map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.to;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onNavigate}
                title={isCollapsed ? item.label : undefined}
                className="relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors"
              >
                {isActive && (
                  <motion.div
                    layoutId="activeNavIndicator"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-xl bg-[var(--violet-light)] border border-[var(--b3)] shadow-sm"
                  />
                )}
                <motion.div
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  className={`relative z-10 flex items-center gap-3 w-full ${
                    isActive ? 'text-[var(--t1)]' : 'text-[var(--t2)] hover:text-[var(--t1)]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0 text-[var(--violet-mid)]" />
                  {!isCollapsed && <span className="flex-1 truncate">{item.label}</span>}
                  {!isCollapsed && 'badge' in item && item.badge && (
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-[var(--surface-3)] text-[var(--t2)]">
                      {passwords.length}
                    </span>
                  )}
                </motion.div>
              </NavLink>
            );
          })}
        </div>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen flex flex-col relative">
      <div className="ambient-mesh" />

      {/* Topbar */}
      <header className="sticky top-0 z-40 h-16 glass-panel border-t-0 border-x-0 px-4 flex items-center gap-3">
        <motion.button
          whileTap={{ scale: 0.94 }}
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="md:hidden p-2 rounded-xl border border-[var(--b2)] text-[var(--t2)] hover:text-[var(--t1)] cursor-pointer"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </motion.button>

        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[var(--violet)] to-[var(--cyan)] flex items-center justify-center text-white shadow-md">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <span className="font-bold text-lg tracking-tight hidden sm:inline" style={{ fontFamily: 'var(--font-head)' }}>
            CyberVault
          </span>
        </div>

        <div className="hidden lg:flex items-center gap-2 ml-3 px-2.5 py-1 rounded-full bg-[var(--emerald-light)] border border-[var(--emerald)]/20 text-[11px] font-mono text-[var(--emerald)]">
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--emerald)] animate-pulse" />
          ENCRYPTED SYNC
        </div>

        <div className="hidden sm:flex items-center px-2.5 py-1 rounded-full bg-[var(--violet-light)] border border-[var(--b3)] text-[10px] font-mono text-[var(--violet-mid)]">
          {appCheckLabel}
        </div>

        <div className="flex-1" />

        <div className="hidden md:flex items-center gap-2 text-xs text-[var(--t2)] font-mono px-3 py-1.5 rounded-xl bg-[var(--surface-2)] border border-[var(--b1)]">
          <UserIcon className="w-3.5 h-3.5 text-[var(--violet-mid)]" />
          <span className="truncate max-w-[180px]">{user?.email ?? '—'}</span>
        </div>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.94 }}
          type="button"
          onClick={toggleTheme}
          title="Toggle Theme"
          className="p-2 rounded-xl border border-[var(--b2)] text-[var(--t2)] hover:text-[var(--t1)] hover:border-[var(--b3)] cursor-pointer"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.94 }}
          type="button"
          onClick={handleLock}
          title="Lock Vault (Ctrl+L)"
          className="p-2 rounded-xl border border-[var(--b2)] text-[var(--t2)] hover:text-[var(--amber)] hover:border-[var(--amber)]/40 cursor-pointer"
        >
          <Lock className="w-4 h-4" />
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.94 }}
          type="button"
          onClick={handleSignOut}
          title="Sign Out"
          className="p-2 rounded-xl border border-[var(--b2)] text-[var(--t2)] hover:text-[var(--rose)] hover:border-[var(--rose)]/40 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
        </motion.button>
      </header>

      {/* Inactivity Rail */}
      <div className="h-0.5 w-full bg-[var(--surface-2)] z-30">
        <div
          className="h-full bg-gradient-to-r from-[var(--violet)] to-[var(--cyan)] transition-all duration-1000 linear"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Body */}
      <div className="flex-1 flex relative z-10">
        {/* Desktop Collapsible Sidebar */}
        <motion.aside
          initial={false}
          animate={{ width: collapsed ? 80 : 256 }}
          transition={{ type: 'spring', stiffness: 320, damping: 32 }}
          className="hidden md:flex sticky top-16 h-[calc(100vh-4rem)] glass-panel border-y-0 border-l-0 z-30 flex-col p-3 shrink-0"
        >
          <div className="flex items-center justify-between px-2 mb-3">
            {!collapsed && (
              <span className="text-[10px] font-mono uppercase tracking-widest text-[var(--t3)]">
                Navigation
              </span>
            )}
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              className="p-1.5 rounded-lg border border-[var(--b1)] text-[var(--t3)] hover:text-[var(--t1)] cursor-pointer ml-auto"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
            </button>
          </div>

          {renderNavLinks(collapsed)}

          <div className="mt-auto pt-3 border-t border-[var(--b1)]">
            <div className="flex items-center justify-center gap-2 px-2.5 py-2.5 rounded-xl bg-[var(--emerald-light)] border border-[var(--emerald)]/20 text-xs text-[var(--emerald)] font-medium">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              {!collapsed && <span className="truncate">AES-256-GCM</span>}
            </div>
          </div>
        </motion.aside>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileOpen(false)}
                className="fixed inset-0 bg-black/50 backdrop-blur-xs z-30 md:hidden"
              />
              <motion.aside
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', stiffness: 340, damping: 34 }}
                className="fixed top-16 left-0 bottom-0 w-64 glass-panel border-y-0 border-l-0 z-40 flex flex-col p-4 md:hidden"
              >
                {renderNavLinks(false, () => setMobileOpen(false))}
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto min-w-0">
          <AnimatePresence mode="wait">
            <PageTransition key={location.pathname}>
              {children ?? <Outlet />}
            </PageTransition>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
