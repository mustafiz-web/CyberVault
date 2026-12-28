import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { AlertTriangle, Copy, Edit2, Eye, EyeOff, Link2, Star, Trash2 } from 'lucide-react';
import { REVEAL_TIMEOUT_MS } from '@/config/constants';
import { passwordStrength } from '@/crypto/strength';
import { getFaviconUrl } from '@/utils/formatters';
import type { PasswordEntry } from '@/types/password';

interface PasswordCardProps {
  entry: PasswordEntry;
  onCopy: (entry: PasswordEntry) => void;
  onEdit: (entry: PasswordEntry) => void;
  onDelete: (entry: PasswordEntry) => void;
  onToggleFav: (entry: PasswordEntry) => void;
}

export function PasswordCard({ entry, onCopy, onEdit, onDelete, onToggleFav }: PasswordCardProps) {
  const [revealed, setRevealed] = useState(false);
  const [faviconErr, setFaviconErr] = useState(false);
  const strength = passwordStrength(entry._pwd);
  const favicon = entry.url && !faviconErr ? getFaviconUrl(entry.url) : null;
  const initials = (entry.name || 'UN').slice(0, 2).toUpperCase();

  useEffect(() => {
    if (!revealed) return;
    const t = window.setTimeout(() => setRevealed(false), REVEAL_TIMEOUT_MS);
    return () => window.clearTimeout(t);
  }, [revealed]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card rounded-2xl p-5 flex flex-col gap-3.5"
    >
      <div className="flex items-start gap-3">
        <div className="w-11 h-11 rounded-xl bg-[var(--violet-light)] border border-[var(--b3)] flex items-center justify-center shrink-0 overflow-hidden font-bold text-sm text-[var(--violet-mid)]">
          {favicon ? (
            <img src={favicon} alt={entry.name} className="w-6 h-6 object-contain" onError={() => setFaviconErr(true)} />
          ) : (
            initials
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-base text-[var(--t1)] truncate" style={{ fontFamily: 'var(--font-head)' }}>
            {entry.name || 'Unknown'}
          </h3>
          <p className="text-xs font-mono text-[var(--t3)] truncate">{entry.email}</p>
          <div className="flex flex-wrap gap-1.5 mt-2">
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[var(--surface-2)] text-[var(--t2)] border border-[var(--b1)]">
              {entry.category}
            </span>
            {entry.breached && (
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[var(--rose-light)] text-[var(--rose)] border border-[var(--rose)]/30">
                Breached
              </span>
            )}
            {strength.score < 3 && entry._pwd && (
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[var(--amber-light)] text-[var(--amber)]">
                Weak
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onToggleFav(entry)}
          className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
            entry.favorite ? 'text-[var(--amber)]' : 'text-[var(--t3)] hover:text-[var(--amber)]'
          }`}
          aria-label="Toggle favorite"
        >
          <Star className="w-4 h-4" fill={entry.favorite ? 'currentColor' : 'none'} />
        </button>
      </div>

      {/* Password Row */}
      <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--b1)]">
        <span className="font-mono text-xs text-[var(--t1)] truncate">
          {revealed ? entry._pwd || '(empty)' : '● ● ● ● ● ● ● ● ● ●'}
        </span>
        <button
          type="button"
          onClick={() => setRevealed((v) => !v)}
          className="text-[var(--t3)] hover:text-[var(--t1)] cursor-pointer shrink-0"
          aria-label="Toggle password visibility"
        >
          {revealed ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>

      {/* Strength */}
      <div>
        <div className="h-1.5 w-full rounded-full bg-[var(--surface-3)] overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${strength.pct}%`, backgroundColor: strength.color }}
          />
        </div>
        <div className="flex justify-between text-[10px] font-mono mt-1">
          <span className="text-[var(--t3)]">STRENGTH</span>
          <span style={{ color: strength.color }}>{strength.label.toUpperCase()}</span>
        </div>
      </div>

      {/* Linked */}
      {entry.linked.length > 0 && (
        <div className="text-xs space-y-1.5">
          <div className="flex items-center gap-1.5 text-[var(--t3)] font-mono text-[10px]">
            <Link2 className="w-3 h-3" /> LINKED ({entry.linked.length})
          </div>
          <div className="flex flex-wrap gap-1">
            {entry.linked.map((l) => (
              <span key={l} className="px-2 py-0.5 rounded-md bg-[var(--cyan-light)] text-[var(--cyan)] text-[11px]">
                {l}
              </span>
            ))}
          </div>
          {entry.linked.length >= 2 && (
            <div className="flex items-center gap-1.5 text-[11px] text-[var(--amber)]">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              {entry.linked.length} services affected if compromised
            </div>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-2 pt-2 border-t border-[var(--b1)] mt-auto">
        <button
          type="button"
          onClick={() => onCopy(entry)}
          className="flex-1 py-1.5 rounded-xl bg-[var(--violet-light)] hover:bg-[var(--violet)] hover:text-white text-[var(--violet-mid)] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <Copy className="w-3.5 h-3.5" /> Copy
        </button>
        <button
          type="button"
          onClick={() => onEdit(entry)}
          className="py-1.5 px-3 rounded-xl border border-[var(--b2)] text-xs text-[var(--t2)] hover:text-[var(--t1)] flex items-center gap-1 cursor-pointer"
        >
          <Edit2 className="w-3.5 h-3.5" /> Edit
        </button>
        <button
          type="button"
          onClick={() => onDelete(entry)}
          className="py-1.5 px-2.5 rounded-xl border border-[var(--b2)] text-[var(--t3)] hover:text-[var(--rose)] hover:border-[var(--rose)]/40 cursor-pointer"
          aria-label="Delete password"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </motion.div>
  );
}
