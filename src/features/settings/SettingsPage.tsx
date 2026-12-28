import { useState } from 'react';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { checkBreached } from '@/crypto/hibp';
import { useVault } from '@/hooks/useVault';
import { useToast } from '@/components/feedback/ToastContext';

export function SettingsPage() {
  const { passwords, settings, updateSettings, savePasswords, addActivity } = useVault();
  const { toast } = useToast();
  const [scanning, setScanning] = useState(false);

  const handleScanBreaches = async () => {
    if (passwords.length === 0) {
      toast('No passwords to scan', 'warn');
      return;
    }
    setScanning(true);
    toast(`Scanning ${passwords.length} passwords against HaveIBeenPwned…`, 'info');
    try {
      let breachedCount = 0;
      const updated = [];
      for (const p of passwords) {
        const breached = p._pwd ? await checkBreached(p._pwd) : false;
        if (breached) breachedCount++;
        updated.push({ ...p, breached });
        await new Promise((r) => setTimeout(r, 200));
      }
      await savePasswords(updated);
      addActivity('security', `Breach scan: ${breachedCount} breached of ${passwords.length}`);
      toast(
        breachedCount > 0 ? `Found ${breachedCount} breached password(s)` : 'No breached passwords found',
        breachedCount > 0 ? 'error' : 'success'
      );
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="text-2xl font-bold tracking-tight" style={{ fontFamily: 'var(--font-head)' }}>
        Settings
      </h1>

      <div className="glass-panel rounded-2xl divide-y divide-[var(--b1)]">
        <div className="p-5 flex items-center justify-between gap-4">
          <div>
            <div className="font-semibold text-sm">Auto-Lock Timer</div>
            <div className="text-xs text-[var(--t3)]">Lock vault after inactivity</div>
          </div>
          <select
            value={settings.autolock}
            onChange={(e) => { updateSettings({ autolock: Number(e.target.value) }); toast('Setting saved', 'success'); }}
            className="px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--b2)] text-sm"
          >
            <option value={60}>1 minute</option>
            <option value={300}>5 minutes</option>
            <option value={900}>15 minutes</option>
            <option value={1800}>30 minutes</option>
          </select>
        </div>

        <div className="p-5 flex items-center justify-between gap-4">
          <div>
            <div className="font-semibold text-sm">Clipboard Clear Timer</div>
            <div className="text-xs text-[var(--t3)]">Auto-clear copied passwords</div>
          </div>
          <select
            value={settings.clipboard}
            onChange={(e) => { updateSettings({ clipboard: Number(e.target.value) }); toast('Setting saved', 'success'); }}
            className="px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--b2)] text-sm"
          >
            <option value={10}>10 seconds</option>
            <option value={30}>30 seconds</option>
            <option value={60}>60 seconds</option>
          </select>
        </div>

        <div className="p-5 flex items-center justify-between gap-4">
          <div>
            <div className="font-semibold text-sm">Blur on Focus Loss</div>
            <div className="text-xs text-[var(--t3)]">Blur revealed passwords when tab is inactive</div>
          </div>
          <input
            type="checkbox"
            checked={settings.blur}
            onChange={(e) => { updateSettings({ blur: e.target.checked }); toast('Setting saved', 'success'); }}
            className="w-4 h-4 accent-[var(--violet)]"
          />
        </div>

        <div className="p-5 flex items-center justify-between gap-4">
          <div>
            <div className="font-semibold text-sm flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-[var(--amber)]" /> Check All Passwords for Breaches
            </div>
            <div className="text-xs text-[var(--t3)]">Scan all entries against HaveIBeenPwned</div>
          </div>
          <button
            type="button"
            disabled={scanning}
            onClick={handleScanBreaches}
            className="px-4 py-2 rounded-xl border border-[var(--b2)] text-xs font-semibold cursor-pointer disabled:opacity-50"
          >
            {scanning ? 'Scanning…' : 'Scan Now'}
          </button>
        </div>

        <div className="p-5 flex items-center justify-between gap-4">
          <div>
            <div className="font-semibold text-sm flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[var(--emerald)]" /> Encryption Standard
            </div>
            <div className="text-xs text-[var(--t3)]">AES-256-GCM · PBKDF2-SHA256 · 310,000 iterations</div>
          </div>
          <span className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-[var(--emerald-light)] text-[var(--emerald)]">
            ACTIVE
          </span>
        </div>
      </div>
    </div>
  );
}
