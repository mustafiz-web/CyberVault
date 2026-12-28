import { useRef, useState } from 'react';
import { Download, FileSpreadsheet, Trash2, Upload } from 'lucide-react';
import { WC } from '@/crypto/webCrypto';
import { useVault } from '@/hooks/useVault';
import { firestoreService } from '@/services/firestoreService';
import { storageService } from '@/services/storageService';
import { useAuth } from '@/state/AuthContext';
import { useToast } from '@/components/feedback/ToastContext';
import { ConfirmModal } from '@/components/modals/ConfirmModal';
import { PassphraseModal } from '@/components/modals/PassphraseModal';
import type { PasswordEntry } from '@/types/password';

export function BackupPage() {
  const { user } = useAuth();
  const { passwords, masterCryptoKey, savePasswords, addActivity } = useVault();
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [exportFmt, setExportFmt] = useState<'json' | 'csv' | null>(null);
  const [importPayload, setImportPayload] = useState<{ version?: string; exportSalt?: string; vault: string } | null>(null);
  const [wipeOpen, setWipeOpen] = useState(false);

  const downloadBlob = (blob: Blob, filename: string) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
  };

  const handleExportPassphrase = async (passphrase: string) => {
    const fmt = exportFmt;
    setExportFmt(null);
    if (!fmt || !passphrase || passphrase.length < 6) {
      toast('Export passphrase must be at least 6 characters', 'warn');
      return;
    }
    const exportSalt = WC.newSalt();
    const exportKey = await WC.deriveKey(passphrase, exportSalt);
    const ts = new Date().toISOString().slice(0, 19).replace(/:/g, '-');

    if (fmt === 'json') {
      const encVault = await WC.encrypt(passwords, exportKey);
      const payload = JSON.stringify(
        {
          version: '6.0',
          encrypted: true,
          algo: 'AES-256-GCM',
          kdf: 'PBKDF2-SHA256-310000',
          exportSalt,
          vault: encVault,
          exportedAt: ts,
          user: user?.email,
        },
        null,
        2
      );
      downloadBlob(new Blob([payload], { type: 'application/json' }), `cybervault-backup-${ts}.json`);
    } else {
      const rows = [['Name', 'Email', 'EncryptedPassword', 'URL', 'Category', 'Linked', 'Notes', 'ExportSalt']];
      for (const p of passwords) {
        const encPwd = await WC.encrypt(p._pwd, exportKey);
        rows.push([p.name, p.email, encPwd, p.url, p.category, (p.linked || []).join('|'), p.notes, exportSalt]);
      }
      const csv = rows.map((r) => r.map((c) => `"${(c || '').replace(/"/g, '""')}"`).join(',')).join('\n');
      downloadBlob(new Blob([csv], { type: 'text/csv' }), `cybervault-export-${ts}.csv`);
    }
    addActivity('vault', `Exported vault (${fmt.toUpperCase()})`);
    toast('Vault exported (AES-256-GCM encrypted)', 'success');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const data = JSON.parse(String(ev.target?.result || '{}'));
        if (!data.vault) throw new Error('Invalid backup file');
        if (data.version === '6.0' && data.exportSalt) {
          setImportPayload(data);
        } else if (masterCryptoKey) {
          const dec = await WC.decrypt<PasswordEntry[]>(data.vault, masterCryptoKey);
          if (!dec) throw new Error('Decryption failed');
          const ids = new Set(passwords.map((p) => p.id));
          const merged = [...passwords, ...dec.filter((p) => !ids.has(p.id))];
          await savePasswords(merged);
          toast(`Imported ${dec.length} entries`, 'success');
        }
      } catch (err) {
        toast(err instanceof Error ? err.message : 'Import failed', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleImportPassphrase = async (passphrase: string) => {
    const payload = importPayload;
    setImportPayload(null);
    if (!payload || !payload.exportSalt) return;
    const key = await WC.deriveKey(passphrase, payload.exportSalt);
    const dec = await WC.decrypt<PasswordEntry[]>(payload.vault, key);
    if (!dec) {
      toast('Wrong export passphrase', 'error');
      return;
    }
    const ids = new Set(passwords.map((p) => p.id));
    const merged = [...passwords, ...dec.filter((p) => !ids.has(p.id))];
    await savePasswords(merged);
    addActivity('vault', `Imported ${dec.length} entries`);
    toast(`Imported ${dec.length} entries`, 'success');
  };

  const handleWipe = async () => {
    setWipeOpen(false);
    if (user) {
      storageService.clearUserVaultData(user.uid);
      await firestoreService.deleteVault(user.uid);
    }
    await savePasswords([]);
    toast('Vault wiped securely', 'warn');
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight" style={{ fontFamily: 'var(--font-head)' }}>
        Backup & Recovery
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button type="button" onClick={() => setExportFmt('json')} className="glass-card rounded-2xl p-6 text-left cursor-pointer">
          <Download className="w-6 h-6 text-[var(--violet-mid)] mb-3" />
          <div className="font-bold text-base">Export JSON</div>
          <div className="text-xs text-[var(--t3)] mt-1">Encrypted vault backup file</div>
        </button>

        <button type="button" onClick={() => setExportFmt('csv')} className="glass-card rounded-2xl p-6 text-left cursor-pointer">
          <FileSpreadsheet className="w-6 h-6 text-[var(--cyan)] mb-3" />
          <div className="font-bold text-base">Export CSV</div>
          <div className="text-xs text-[var(--t3)] mt-1">Encrypted CSV spreadsheet</div>
        </button>

        <button type="button" onClick={() => fileRef.current?.click()} className="glass-card rounded-2xl p-6 text-left cursor-pointer">
          <Upload className="w-6 h-6 text-[var(--emerald)] mb-3" />
          <div className="font-bold text-base">Import JSON</div>
          <div className="text-xs text-[var(--t3)] mt-1">Restore from backup file</div>
        </button>

        <button type="button" onClick={() => setWipeOpen(true)} className="glass-card rounded-2xl p-6 text-left cursor-pointer border-[var(--rose)]/30">
          <Trash2 className="w-6 h-6 text-[var(--rose)] mb-3" />
          <div className="font-bold text-base text-[var(--rose)]">Secure Wipe</div>
          <div className="text-xs text-[var(--t3)] mt-1">Permanently delete all data</div>
        </button>
      </div>

      <input ref={fileRef} type="file" accept=".json" className="hidden" onChange={handleFileChange} />

      <PassphraseModal
        open={exportFmt !== null}
        title="Export Passphrase"
        label="Set a passphrase for this export file (minimum 6 characters):"
        onSubmit={handleExportPassphrase}
        onCancel={() => setExportFmt(null)}
      />

      <PassphraseModal
        open={importPayload !== null}
        title="Import Passphrase"
        label="Enter the export passphrase for this backup file:"
        onSubmit={handleImportPassphrase}
        onCancel={() => setImportPayload(null)}
      />

      <ConfirmModal
        open={wipeOpen}
        title="Secure Wipe"
        message="This will PERMANENTLY DELETE ALL passwords from this device and cloud storage. This cannot be undone."
        confirmLabel="Wipe Vault"
        onConfirm={handleWipe}
        onCancel={() => setWipeOpen(false)}
      />
    </div>
  );
}
