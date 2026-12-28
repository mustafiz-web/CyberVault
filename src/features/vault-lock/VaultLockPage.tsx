import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Eye, EyeOff, KeyRound, Lock, LogOut, ShieldCheck, Unlock } from 'lucide-react';
import { MAX_FAILED_ATTEMPTS } from '@/config/constants';
import { checkBreached } from '@/crypto/hibp';
import { legacyDeriveKey, legacyHashCheck } from '@/crypto/legacyCrypto';
import { WC } from '@/crypto/webCrypto';
import { useVault } from '@/hooks/useVault';
import { firestoreService } from '@/services/firestoreService';
import { storageService } from '@/services/storageService';
import { syncService } from '@/services/syncService';
import { useAuth } from '@/state/AuthContext';
import { useToast } from '@/components/feedback/ToastContext';
import type { ActivityLogEntry } from '@/types/vault';
import type { PasswordEntry } from '@/types/password';

export function VaultLockPage() {
  const { user, signOut } = useAuth();
  const { unlockWithKey, lockVault } = useVault();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'loading' | 'unlock' | 'setup'>('loading');
  const [masterPwd, setMasterPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    let active = true;

    (async () => {
      let salt = storageService.getSalt(user.uid);
      let hash = storageService.getMasterHash(user.uid);

      if (!salt || !hash) {
        const cloud = await firestoreService.loadMasterKey(user.uid);
        if (cloud && active) {
          salt = cloud.salt;
          hash = cloud.masterHash;
          storageService.setSalt(user.uid, salt);
          storageService.setMasterHash(user.uid, hash);
          toast('Vault credentials synced from cloud', 'success');
        }
      }

      if (active) {
        setMode(hash ? 'unlock' : 'setup');
      }
    })();

    return () => {
      active = false;
    };
  }, [user, toast]);

  const loadVaultData = async (cryptoKey: CryptoKey, legacyKey: string | null) => {
    if (!user) return;
    let entries: PasswordEntry[] = [];
    let logs: ActivityLogEntry[] = [];

    const localVault = storageService.getEncryptedVault(user.uid);
    if (localVault) {
      const dec = await syncService.decryptVaultBlob(localVault, cryptoKey, legacyKey);
      if (dec) entries = dec;
    }

    const localLog = storageService.getEncryptedLog(user.uid);
    if (localLog) {
      const decLog = await WC.decrypt<ActivityLogEntry[]>(localLog, cryptoKey);
      if (decLog) logs = decLog;
    }

    const cloudEntries = await syncService.pullFromCloud(user.uid, cryptoKey, legacyKey);
    if (cloudEntries) {
      entries = cloudEntries;
    }

    unlockWithKey(cryptoKey, entries, logs);
    navigate('/dashboard', { replace: true });
  };

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !masterPwd) return;
    setError('');
    setBusy(true);

    try {
      const salt = storageService.getSalt(user.uid);
      const storedHash = storageService.getMasterHash(user.uid);
      if (!salt || !storedHash) {
        setError('Vault salt or hash missing. Please sign out and back in.');
        setBusy(false);
        return;
      }

      const hashNew = await WC.hashMaster(masterPwd, salt);
      const legacyKey = legacyDeriveKey(masterPwd, user.uid);
      const hashLeg = legacyHashCheck(legacyKey);

      if (hashNew === storedHash || hashLeg === storedHash) {
        const cryptoKey = await WC.deriveKey(masterPwd, salt);
        if (hashLeg === storedHash && hashNew !== storedHash) {
          storageService.setMasterHash(user.uid, hashNew);
          await firestoreService.saveMasterKey(user.uid, salt, hashNew);
        }
        await loadVaultData(cryptoKey, legacyKey);
      } else {
        const nextAttempts = failedAttempts + 1;
        setFailedAttempts(nextAttempts);
        setMasterPwd('');
        setError(`Incorrect master password — attempt ${nextAttempts}/${MAX_FAILED_ATTEMPTS}`);
        if (nextAttempts >= MAX_FAILED_ATTEMPTS) {
          toast('Too many failed attempts — signing out', 'error');
          lockVault();
          await signOut();
          navigate('/login', { replace: true });
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unlock failed');
    } finally {
      setBusy(false);
    }
  };

  const handleSetupMaster = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setError('');
    if (masterPwd.length < 8) {
      setError('Minimum 8 characters required.');
      return;
    }
    if (masterPwd !== confirmPwd) {
      setError('Passwords do not match.');
      return;
    }

    setBusy(true);
    try {
      const breached = await checkBreached(masterPwd);
      if (breached) {
        toast('Warning: This password was found in a data breach.', 'warn');
      }

      const salt = storageService.getSalt(user.uid) || WC.newSalt();
      storageService.setSalt(user.uid, salt);
      const cryptoKey = await WC.deriveKey(masterPwd, salt);
      const masterHash = await WC.hashMaster(masterPwd, salt);
      storageService.setMasterHash(user.uid, masterHash);
      await firestoreService.saveMasterKey(user.uid, salt, masterHash);

      toast('Vault secured with AES-256-GCM + PBKDF2', 'success');
      unlockWithKey(cryptoKey, [], []);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to set master password');
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    lockVault();
    await signOut();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative">
      <div className="ambient-mesh" />

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="relative z-10 w-full max-w-md glass-panel rounded-3xl p-8 text-center overflow-hidden"
      >
        <div className="h-1 w-full absolute top-0 left-0 bg-gradient-to-r from-[var(--violet)] via-[var(--cyan)] to-[var(--emerald)]" />

        <div className="w-16 h-16 rounded-2xl bg-[var(--violet-light)] border border-[var(--b3)] text-[var(--violet-mid)] flex items-center justify-center mx-auto mb-5">
          {mode === 'setup' ? <KeyRound className="w-8 h-8" /> : <Lock className="w-8 h-8" />}
        </div>

        <h1 className="text-2xl font-bold mb-1" style={{ fontFamily: 'var(--font-head)' }}>
          {mode === 'setup' ? 'Set Master Password' : 'Vault Locked'}
        </h1>
        <p className="text-xs font-mono text-[var(--t3)] mb-5">
          AES-256-GCM · PBKDF2 (310k) · Zero-Knowledge
        </p>

        <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--b1)] text-xs mb-6">
          <span className="text-[var(--t3)]">Authenticated as</span>
          <span className="font-mono text-[var(--t1)] truncate max-w-[200px]">{user?.email}</span>
        </div>

        {mode === 'loading' ? (
          <p className="text-sm text-[var(--t2)] py-6">Checking vault credentials…</p>
        ) : (
          <form onSubmit={mode === 'setup' ? handleSetupMaster : handleUnlock} className="space-y-4 text-left">
            <div>
              <label className="block text-xs font-medium text-[var(--t2)] mb-1.5">
                Master Password
              </label>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={masterPwd}
                  onChange={(e) => setMasterPwd(e.target.value)}
                  placeholder="Enter master password"
                  autoFocus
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

            {mode === 'setup' && (
              <div>
                <label className="block text-xs font-medium text-[var(--t2)] mb-1.5">
                  Confirm Master Password
                </label>
                <input
                  type="password"
                  value={confirmPwd}
                  onChange={(e) => setConfirmPwd(e.target.value)}
                  placeholder="Repeat master password"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--b2)] text-sm text-[var(--t1)] focus:outline-none focus:border-[var(--violet)]"
                />
              </div>
            )}

            {error && (
              <div className="text-xs text-[var(--rose)] bg-[var(--rose-light)] border border-[var(--rose)]/25 rounded-xl px-3 py-2">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[var(--violet)] to-[var(--cyan)] text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Unlock className="w-4 h-4" />
              {busy ? 'Decrypting…' : mode === 'setup' ? 'Secure & Open Vault' : 'Decrypt & Unlock Vault'}
            </button>
          </form>
        )}

        <div className="mt-6 pt-4 border-t border-[var(--b1)] flex items-center justify-between text-xs text-[var(--t3)]">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[var(--emerald)]" /> Local-only decryption
          </span>
          <button
            type="button"
            onClick={handleSignOut}
            className="flex items-center gap-1 text-[var(--t2)] hover:text-[var(--rose)] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </motion.div>
    </div>
  );
}
