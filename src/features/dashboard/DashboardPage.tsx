import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { AlertTriangle, Download, KeyRound, Network, Plus, ShieldCheck, Zap } from 'lucide-react';
import { passwordStrength } from '@/crypto/strength';
import { useVault } from '@/hooks/useVault';
import { useAuth } from '@/state/AuthContext';

export function DashboardPage() {
  const { user } = useAuth();
  const { passwords, activityLog } = useVault();

  const total = passwords.length;
  const weak = passwords.filter((p) => passwordStrength(p._pwd).score < 3).length;
  const linkedTotal = passwords.reduce((sum, p) => sum + (p.linked?.length || 0), 0);
  const health = total === 0 ? '—' : weak === 0 ? 'A+' : weak < total / 4 ? 'B' : weak < total / 2 ? 'C' : 'D';

  const stats = [
    { label: 'Total Passwords', value: total, sub: 'Encrypted entries', icon: KeyRound, color: 'var(--violet-mid)' },
    { label: 'Weak Passwords', value: weak, sub: 'Need attention', icon: AlertTriangle, color: 'var(--rose)' },
    { label: 'Linked Services', value: linkedTotal, sub: 'Account bindings', icon: Network, color: 'var(--cyan)' },
    { label: 'Vault Health', value: health, sub: 'Overall score', icon: ShieldCheck, color: 'var(--emerald)' },
  ];

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-widest text-[var(--violet-mid)] mb-1">
            Welcome back
          </p>
          <h1 className="text-2xl font-bold tracking-tight" style={{ fontFamily: 'var(--font-head)' }}>
            {user?.email ?? 'CyberVault Agent'}
          </h1>
          <p className="text-xs text-[var(--t3)] mt-1">
            Your vault is unlocked and protected with AES-256-GCM encryption.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/passwords"
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-[var(--violet)] to-[var(--cyan)] text-white text-sm font-semibold flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Manage Vault
          </Link>
          <Link
            to="/generator"
            className="px-4 py-2 rounded-xl glass-card text-sm font-medium flex items-center gap-2"
          >
            <Zap className="w-4 h-4 text-[var(--cyan)]" /> Generator
          </Link>
          <Link
            to="/backup"
            className="px-4 py-2 rounded-xl glass-card text-sm font-medium flex items-center gap-2"
          >
            <Download className="w-4 h-4 text-[var(--emerald)]" /> Backup
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card rounded-2xl p-5"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-[var(--t2)]">{s.label}</span>
                <Icon className="w-4 h-4" style={{ color: s.color }} />
              </div>
              <div className="text-3xl font-extrabold mb-1" style={{ fontFamily: 'var(--font-head)' }}>
                {s.value}
              </div>
              <div className="text-xs text-[var(--t3)]">{s.sub}</div>
            </motion.div>
          );
        })}
      </div>

      <div className="glass-panel rounded-2xl p-5">
        <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--t2)] mb-4">
          Recent Activity
        </h2>
        {activityLog.length === 0 ? (
          <p className="text-xs font-mono text-[var(--t3)] py-4 text-center">No activity recorded yet</p>
        ) : (
          <div className="space-y-2.5">
            {activityLog.slice(0, 5).map((item, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs py-2 border-b border-[var(--b1)] last:border-0">
                <span className="text-[var(--t1)]">{item.text}</span>
                <span className="font-mono text-[var(--t3)]">{item.time}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
