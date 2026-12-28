import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Eye, EyeOff, Lock, Mail, ShieldCheck, UserPlus, LogIn } from 'lucide-react';
import { RATE_LIMIT_BACKOFF_MS } from '@/config/constants';
import { checkBreached } from '@/crypto/hibp';
import { authService } from '@/services/authService';
import { useAuth } from '@/state/AuthContext';
import { useToast } from '@/components/feedback/ToastContext';
import { getFirebaseAuthErrorMessage } from '@/utils/errorHandler';
import type { AuthTab } from '@/types/auth';

export function AuthPage() {
  const { user, setUser } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [tab, setTab] = useState<AuthTab>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const attemptsRef = useRef(0);
  const lockedUntilRef = useRef(0);

  useEffect(() => {
    if (user) {
      navigate('/unlock', { replace: true });
    }
  }, [user, navigate]);

  const gateRateLimit = async (): Promise<boolean> => {
    const now = Date.now();
    if (now < lockedUntilRef.current) {
      const wait = Math.ceil((lockedUntilRef.current - now) / 1000);
      toast(`Too many attempts. Wait ${wait}s`, 'error');
      return false;
    }
    const delay = RATE_LIMIT_BACKOFF_MS[Math.min(attemptsRef.current, RATE_LIMIT_BACKOFF_MS.length - 1)];
    if (delay > 0) {
      await new Promise((r) => setTimeout(r, delay));
    }
    attemptsRef.current += 1;
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please fill all fields.');
      return;
    }
    if (tab === 'register' && password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (!(await gateRateLimit())) return;

    setSubmitting(true);
    try {
      if (tab === 'register') {
        toast('Checking password security…', 'info');
        const breached = await checkBreached(password);
        if (breached) {
          setError('This password was found in a data breach. Please choose a different one.');
          toast('Password found in known data breach!', 'error');
          setSubmitting(false);
          return;
        }
        const newUser = await authService.register(email.trim(), password);
        attemptsRef.current = 0;
        setUser(newUser);
        toast('Account created successfully', 'success');
        navigate('/unlock', { replace: true });
      } else {
        const loggedIn = await authService.signIn(email.trim(), password);
        attemptsRef.current = 0;
        setUser(loggedIn);
        navigate('/unlock', { replace: true });
      }
    } catch (err) {
      if (attemptsRef.current >= 5) {
        lockedUntilRef.current = Date.now() + 60_000;
        toast('Account temporarily locked for 60 seconds', 'error');
      }
      setError(getFirebaseAuthErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setSubmitting(true);
    try {
      const gUser = await authService.signInWithGoogle();
      attemptsRef.current = 0;
      setUser(gUser);
      toast(`Signed in with Google: ${gUser.email}`, 'success');
      navigate('/unlock', { replace: true });
    } catch (err) {
      setError(getFirebaseAuthErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative">
      <div className="ambient-mesh" />

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.35 }}
        className="relative z-10 w-full max-w-4xl glass-panel rounded-3xl overflow-hidden grid grid-cols-1 md:grid-cols-2"
      >
        {/* Brand Side */}
        <div className="hidden md:flex flex-col justify-between p-10 bg-gradient-to-br from-[var(--violet)]/20 via-transparent to-[var(--cyan)]/10 border-r border-[var(--b1)]">
          <div>
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[var(--violet)] to-[var(--cyan)] flex items-center justify-center text-white shadow-lg mb-6">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight mb-2" style={{ fontFamily: 'var(--font-head)' }}>
              CyberVault Pro
            </h1>
            <p className="text-xs font-mono tracking-widest text-[var(--t3)] uppercase">
              Zero-Knowledge · AES-256-GCM · PBKDF2
            </p>
          </div>

          <div className="space-y-4 text-sm text-[var(--t2)]">
            <div className="glass-card rounded-xl p-3.5">
              <div className="font-semibold text-[var(--t1)]">Client-Side Encryption</div>
              <div className="text-xs text-[var(--t3)]">Your master password never leaves your device.</div>
            </div>
            <div className="glass-card rounded-xl p-3.5">
              <div className="font-semibold text-[var(--t1)]">Cross-Device Sync</div>
              <div className="text-xs text-[var(--t3)]">Real-time encrypted backup via Firebase.</div>
            </div>
          </div>
        </div>

        {/* Form Side */}
        <div className="p-8 sm:p-10 flex flex-col justify-center">
          <h2 className="text-2xl font-bold mb-1" style={{ fontFamily: 'var(--font-head)' }}>
            Access Your Vault
          </h2>
          <p className="text-xs text-[var(--t3)] mb-6">
            All data encrypted client-side — zero knowledge architecture
          </p>

          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[var(--surface-2)] border border-[var(--b1)] mb-6">
            <button
              type="button"
              onClick={() => { setTab('login'); setError(''); }}
              className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                tab === 'login' ? 'bg-[var(--violet)] text-white shadow-sm' : 'text-[var(--t2)] hover:text-[var(--t1)]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setTab('register'); setError(''); }}
              className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                tab === 'register' ? 'bg-[var(--violet)] text-white shadow-sm' : 'text-[var(--t2)] hover:text-[var(--t1)]'
              }`}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-medium text-[var(--t2)] mb-1.5">
                <Mail className="w-3.5 h-3.5" /> Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="agent@cybervault.io"
                autoComplete="email"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--b2)] text-sm text-[var(--t1)] focus:outline-none focus:border-[var(--violet)]"
              />
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-medium text-[var(--t2)] mb-1.5">
                <Lock className="w-3.5 h-3.5" /> Password {tab === 'register' && '(min. 8 chars)'}
              </label>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••"
                  autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
                  className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-[var(--surface-2)] border border-[var(--b2)] text-sm text-[var(--t1)] focus:outline-none focus:border-[var(--violet)]"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--t3)] hover:text-[var(--t1)] cursor-pointer"
                >
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="text-xs text-[var(--rose)] bg-[var(--rose-light)] border border-[var(--rose)]/25 rounded-xl px-3 py-2">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[var(--violet)] to-[var(--violet-dark)] hover:opacity-95 text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {tab === 'login' ? <LogIn className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
              {submitting ? 'Authenticating…' : tab === 'login' ? 'Access Vault' : 'Create Account'}
            </button>
          </form>

          <div className="flex items-center gap-3 my-5">
            <div className="h-px flex-1 bg-[var(--b1)]" />
            <span className="text-[11px] text-[var(--t3)] uppercase font-mono">or</span>
            <div className="h-px flex-1 bg-[var(--b1)]" />
          </div>

          <button
            type="button"
            onClick={handleGoogle}
            disabled={submitting}
            className="w-full py-2.5 rounded-xl glass-card text-sm font-medium text-[var(--t1)] flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50"
          >
            Continue with Google
          </button>
        </div>
      </motion.div>
    </div>
  );
}
