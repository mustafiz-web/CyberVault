import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Eye, EyeOff, Plus, X, Zap } from 'lucide-react';
import { checkBreached } from '@/crypto/hibp';
import { passwordStrength } from '@/crypto/strength';
import { generateUid } from '@/utils/formatters';
import type { PasswordCategory, PasswordEntry } from '@/types/password';

interface PasswordModalProps {
  open: boolean;
  editing: PasswordEntry | null;
  onSave: (entry: PasswordEntry) => Promise<void>;
  onClose: () => void;
}

const CATEGORIES: PasswordCategory[] = ['Other', 'Social', 'Email', 'Banking', 'Shopping', 'Work', 'Gaming'];

export function PasswordModal({ open, editing, onSave, onClose }: PasswordModalProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<PasswordCategory>('Other');
  const [email, setEmail] = useState('');
  const [pwd, setPwd] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [url, setUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [favorite, setFavorite] = useState(false);
  const [linked, setLinked] = useState<string[]>([]);
  const [linkedInput, setLinkedInput] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editing) {
      setName(editing.name);
      setCategory(editing.category);
      setEmail(editing.email);
      setPwd(editing._pwd);
      setUrl(editing.url);
      setNotes(editing.notes);
      setFavorite(editing.favorite);
      setLinked(editing.linked || []);
    } else {
      setName('');
      setCategory('Other');
      setEmail('');
      setPwd('');
      setUrl('');
      setNotes('');
      setFavorite(false);
      setLinked([]);
    }
    setShowPwd(false);
    setLinkedInput('');
  }, [editing, open]);

  const generateQuick = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$%^&*';
    const arr = new Uint32Array(16);
    crypto.getRandomValues(arr);
    setPwd(Array.from(arr).map((n) => chars[n % chars.length]).join(''));
  };

  const addLinked = () => {
    const val = linkedInput.trim();
    if (val && !linked.includes(val)) {
      setLinked((prev) => [...prev, val]);
      setLinkedInput('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!name.trim() && !email.trim()) || !pwd) return;
    setSaving(true);
    try {
      const breached = await checkBreached(pwd);
      const now = Date.now();
      await onSave({
        id: editing?.id ?? generateUid(),
        name: name.trim() || 'Unknown',
        email: email.trim(),
        _pwd: pwd,
        url: url.trim(),
        notes: notes.trim(),
        category,
        favorite,
        linked,
        createdAt: editing?.createdAt ?? now,
        updatedAt: now,
        breached,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const strength = passwordStrength(pwd);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto"
        >
          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            className="glass-panel rounded-2xl max-w-lg w-full p-6 relative overflow-hidden my-8"
          >
            <div className="h-1 w-full absolute top-0 left-0 bg-gradient-to-r from-[var(--violet)] to-[var(--cyan)]" />

            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold" style={{ fontFamily: 'var(--font-head)' }}>
                {editing ? 'Edit Password' : 'Add Password'}
              </h3>
              <button type="button" onClick={onClose} className="text-[var(--t3)] hover:text-[var(--t1)] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[var(--t2)] mb-1">Service Name</label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Gmail, GitHub…"
                    className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--b2)] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[var(--t2)] mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as PasswordCategory)}
                    className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--b2)] text-sm"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-[var(--t2)] mb-1">Email / Username</label>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="user@example.com"
                  className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--b2)] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs text-[var(--t2)] mb-1">Password</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type={showPwd ? 'text' : 'password'}
                      value={pwd}
                      onChange={(e) => setPwd(e.target.value)}
                      placeholder="Enter or generate password"
                      required
                      className="w-full px-3 py-2 pr-9 rounded-xl bg-[var(--surface-2)] border border-[var(--b2)] text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPwd((v) => !v)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--t3)] cursor-pointer"
                    >
                      {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={generateQuick}
                    title="Generate Password"
                    className="px-3 rounded-xl bg-[var(--violet-light)] text-[var(--violet-mid)] border border-[var(--b3)] cursor-pointer"
                  >
                    <Zap className="w-4 h-4" />
                  </button>
                </div>
                <div className="mt-2 h-1.5 rounded-full bg-[var(--surface-3)] overflow-hidden">
                  <div className="h-full transition-all" style={{ width: `${strength.pct}%`, backgroundColor: strength.color }} />
                </div>
              </div>

              <div>
                <label className="block text-xs text-[var(--t2)] mb-1">Website URL</label>
                <input
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://example.com"
                  className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--b2)] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs text-[var(--t2)] mb-1">Linked Platforms</label>
                <div className="flex gap-2 mb-2">
                  <input
                    value={linkedInput}
                    onChange={(e) => setLinkedInput(e.target.value)}
                    placeholder="e.g. Netflix, Spotify…"
                    className="flex-1 px-3 py-1.5 rounded-xl bg-[var(--surface-2)] border border-[var(--b2)] text-xs"
                  />
                  <button
                    type="button"
                    onClick={addLinked}
                    className="px-3 py-1.5 rounded-xl border border-[var(--b2)] text-xs flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add
                  </button>
                </div>
                {linked.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {linked.map((l) => (
                      <span key={l} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--cyan-light)] text-[var(--cyan)] text-xs">
                        {l}
                        <button type="button" onClick={() => setLinked((p) => p.filter((x) => x !== l))} className="cursor-pointer">
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs text-[var(--t2)] mb-1">Secure Notes</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  placeholder="Optional encrypted notes…"
                  className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--b2)] text-sm"
                />
              </div>

              <label className="flex items-center gap-2 text-sm text-[var(--t2)] cursor-pointer">
                <input type="checkbox" checked={favorite} onChange={(e) => setFavorite(e.target.checked)} />
                Mark as Favorite
              </label>
            </div>

            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-[var(--b1)]">
              <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-[var(--b2)] text-sm cursor-pointer">
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-[var(--violet)] text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
              >
                {saving ? 'Encrypting…' : 'Save Encrypted'}
              </button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
