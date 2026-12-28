import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Lock } from 'lucide-react';

interface PassphraseModalProps {
  open: boolean;
  title: string;
  label: string;
  onSubmit: (passphrase: string) => void;
  onCancel: () => void;
}

export function PassphraseModal({ open, title, label, onSubmit, onCancel }: PassphraseModalProps) {
  const [value, setValue] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = value;
    setValue('');
    onSubmit(trimmed);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[10001] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        >
          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            className="glass-panel rounded-2xl max-w-md w-full p-6 text-center relative overflow-hidden"
          >
            <div className="h-1 w-full absolute top-0 left-0 bg-gradient-to-r from-[var(--violet)] to-[var(--cyan)]" />
            <div className="w-12 h-12 rounded-2xl bg-[var(--violet-light)] text-[var(--violet-mid)] flex items-center justify-center mx-auto mb-4">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-[var(--t1)] mb-2" style={{ fontFamily: 'var(--font-head)' }}>
              {title}
            </h3>
            <p className="text-sm text-[var(--t2)] mb-4">{label}</p>
            <input
              type="password"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Enter passphrase…"
              autoFocus
              className="w-full px-4 py-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--b2)] text-[var(--t1)] text-center tracking-widest text-sm focus:outline-none focus:border-[var(--violet)] mb-5"
            />
            <div className="flex gap-3 justify-center">
              <button
                type="button"
                onClick={() => {
                  setValue('');
                  onCancel();
                }}
                className="px-4 py-2 rounded-xl border border-[var(--b2)] text-sm text-[var(--t2)] hover:text-[var(--t1)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[var(--violet)] hover:bg-[var(--violet-dark)] text-white text-sm font-semibold cursor-pointer"
              >
                Continue
              </button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
