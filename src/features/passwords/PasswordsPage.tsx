import { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { passwordStrength } from '@/crypto/strength';
import { useClipboard } from '@/hooks/useClipboard';
import { useVault } from '@/hooks/useVault';
import { useToast } from '@/components/feedback/ToastContext';
import { ConfirmModal } from '@/components/modals/ConfirmModal';
import { PasswordCard } from './PasswordCard';
import { PasswordModal } from './PasswordModal';
import type { PasswordEntry, PasswordSortOption } from '@/types/password';

export function PasswordsPage() {
  const { passwords, settings, savePasswords, addActivity } = useVault();
  const { copy } = useClipboard(settings.clipboard);
  const { toast } = useToast();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState<PasswordSortOption>('date-desc');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PasswordEntry | null>(null);
  const [deleting, setDeleting] = useState<PasswordEntry | null>(null);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    const list = passwords.filter((p) => {
      const matchesSearch = !q || `${p.name} ${p.email} ${p.url}`.toLowerCase().includes(q);
      const matchesCat = !category || p.category === category;
      return matchesSearch && matchesCat;
    });
    if (sort === 'date-desc') return [...list].sort((a, b) => b.createdAt - a.createdAt);
    if (sort === 'date-asc') return [...list].sort((a, b) => a.createdAt - b.createdAt);
    if (sort === 'name-asc') return [...list].sort((a, b) => a.name.localeCompare(b.name));
    return [...list].sort((a, b) => passwordStrength(b._pwd).score - passwordStrength(a._pwd).score);
  }, [passwords, search, category, sort]);

  const handleCopy = async (entry: PasswordEntry) => {
    if (!entry._pwd) return;
    const ok = await copy(entry._pwd);
    if (ok) {
      addActivity('copy', `Copied: ${entry.name}`);
      toast(`Password copied — clears in ${settings.clipboard}s`, 'success');
    }
  };

  const handleSave = async (entry: PasswordEntry) => {
    const exists = passwords.some((p) => p.id === entry.id);
    const next = exists ? passwords.map((p) => (p.id === entry.id ? entry : p)) : [entry, ...passwords];
    await savePasswords(next);
    addActivity(exists ? 'edit' : 'add', `${exists ? 'Updated' : 'Added'}: ${entry.name}`);
    toast(exists ? 'Password updated' : 'Password saved & encrypted', 'success');
  };

  const handleDelete = async () => {
    if (!deleting) return;
    await savePasswords(passwords.filter((p) => p.id !== deleting.id));
    addActivity('delete', `Deleted: ${deleting.name}`);
    toast('Entry deleted', 'warn');
    setDeleting(null);
  };

  const handleToggleFav = async (entry: PasswordEntry) => {
    const next = passwords.map((p) => (p.id === entry.id ? { ...p, favorite: !p.favorite } : p));
    await savePasswords(next);
    toast(!entry.favorite ? 'Added to favorites' : 'Removed from favorites', 'info');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight" style={{ fontFamily: 'var(--font-head)' }}>
          Password Vault
        </h1>
        <button
          type="button"
          onClick={() => { setEditing(null); setModalOpen(true); }}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-[var(--violet)] to-[var(--cyan)] text-white text-sm font-semibold flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Password
        </button>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[var(--t3)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search services, emails, URLs…"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-panel text-sm focus:outline-none focus:border-[var(--violet)]"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl glass-panel text-sm"
        >
          <option value="">All Categories</option>
          <option>Social</option><option>Email</option><option>Banking</option>
          <option>Shopping</option><option>Work</option><option>Gaming</option><option>Other</option>
        </select>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as PasswordSortOption)}
          className="px-3.5 py-2.5 rounded-xl glass-panel text-sm"
        >
          <option value="date-desc">Newest First</option>
          <option value="date-asc">Oldest First</option>
          <option value="name-asc">Name A–Z</option>
          <option value="strength-desc">Strongest</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center text-[var(--t3)]">
          No passwords found. Add your first encrypted entry to get started.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((entry) => (
            <PasswordCard
              key={entry.id}
              entry={entry}
              onCopy={handleCopy}
              onEdit={(e) => { setEditing(e); setModalOpen(true); }}
              onDelete={setDeleting}
              onToggleFav={handleToggleFav}
            />
          ))}
        </div>
      )}

      <PasswordModal
        open={modalOpen}
        editing={editing}
        onSave={handleSave}
        onClose={() => setModalOpen(false)}
      />

      <ConfirmModal
        open={Boolean(deleting)}
        title="Delete Password"
        message={`Permanently delete "${deleting?.name}"? This action cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
