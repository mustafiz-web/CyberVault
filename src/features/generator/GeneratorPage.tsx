import { useCallback, useEffect, useState } from 'react';
import { Copy, Zap } from 'lucide-react';
import { passwordStrength } from '@/crypto/strength';
import { useToast } from '@/components/feedback/ToastContext';

export function GeneratorPage() {
  const { toast } = useToast();
  const [length, setLength] = useState(16);
  const [upper, setUpper] = useState(true);
  const [lower, setLower] = useState(true);
  const [nums, setNums] = useState(true);
  const [syms, setSyms] = useState(false);
  const [noAmbig, setNoAmbig] = useState(false);
  const [output, setOutput] = useState('');

  const generate = useCallback(() => {
    let chars = '';
    if (upper) chars += noAmbig ? 'ABCDEFGHJKLMNPQRSTUVWXYZ' : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (lower) chars += noAmbig ? 'abcdefghjkmnpqrstuvwxyz' : 'abcdefghijklmnopqrstuvwxyz';
    if (nums) chars += noAmbig ? '23456789' : '0123456789';
    if (syms) chars += '!@#$%^&*()-_=+[]{}|;:,.<>?';
    if (!chars) chars = 'abcdefghijklmnopqrstuvwxyz';

    const arr = new Uint32Array(length);
    crypto.getRandomValues(arr);
    setOutput(Array.from(arr).map((n) => chars[n % chars.length]).join(''));
  }, [length, upper, lower, nums, syms, noAmbig]);

  useEffect(() => {
    generate();
  }, [generate]);

  const handleCopy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    toast('Password copied to clipboard', 'success');
  };

  const strength = passwordStrength(output);

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-2xl font-bold tracking-tight" style={{ fontFamily: 'var(--font-head)' }}>
        Password Generator
      </h1>

      <div className="glass-panel rounded-2xl p-6 space-y-5">
        <div className="p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--b2)] font-mono text-lg break-all text-center select-all">
          {output}
        </div>

        <div>
          <div className="h-1.5 rounded-full bg-[var(--surface-3)] overflow-hidden">
            <div className="h-full transition-all" style={{ width: `${strength.pct}%`, backgroundColor: strength.color }} />
          </div>
          <div className="flex justify-between text-[11px] font-mono mt-1">
            <span className="text-[var(--t3)]">STRENGTH</span>
            <span style={{ color: strength.color }}>{strength.label.toUpperCase()}</span>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span>Length: <strong>{length}</strong></span>
            <input
              type="range"
              min={8}
              max={64}
              value={length}
              onChange={(e) => setLength(Number(e.target.value))}
              className="w-48 accent-[var(--violet)]"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-sm text-[var(--t2)]">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={upper} onChange={(e) => setUpper(e.target.checked)} /> Uppercase A–Z
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={lower} onChange={(e) => setLower(e.target.checked)} /> Lowercase a–z
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={nums} onChange={(e) => setNums(e.target.checked)} /> Numbers 0–9
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={syms} onChange={(e) => setSyms(e.target.checked)} /> Symbols !@#$
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={noAmbig} onChange={(e) => setNoAmbig(e.target.checked)} /> No Ambiguous
            </label>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={generate}
            className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[var(--violet)] to-[var(--cyan)] text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Zap className="w-4 h-4" /> Generate
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="px-5 py-2.5 rounded-xl border border-[var(--b2)] text-sm font-semibold flex items-center gap-2 cursor-pointer"
          >
            <Copy className="w-4 h-4" /> Copy
          </button>
        </div>
      </div>
    </div>
  );
}
