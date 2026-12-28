import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle } from 'lucide-react';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            className="glass-panel rounded-2xl max-w-md w-full p-6 text-center relative overflow-hidden"
          >
            <div className="h-1 w-full absolute top-0 left-0 bg-gradient-to-r from-[var(--violet)] via-[var(--rose)] to-[var(--cyan)]" />
            <div className="w-12 h-12 rounded-2xl bg-[var(--rose-light)] text-[var(--rose)] flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-[var(--t1)] mb-2" style={{ fontFamily: 'var(--font-head)' }}>
              {title}
            </h3>
            <p className="text-sm text-[var(--t2)] whitespace-pre-line mb-6">{message}</p>
            <div className="flex gap-3 justify-center">
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 rounded-xl border border-[var(--b2)] text-sm text-[var(--t2)] hover:text-[var(--t1)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className="px-5 py-2 rounded-xl bg-[var(--rose)] hover:bg-[var(--rose-dark)] text-white text-sm font-semibold cursor-pointer"
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
