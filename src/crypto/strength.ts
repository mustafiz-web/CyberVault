import type { StrengthResult } from './cryptoTypes';

const LEVELS: Array<Omit<StrengthResult, 'score'>> = [
  { label: 'Very Weak', color: '#f43f5e', pct: 10 },
  { label: 'Weak', color: '#f97316', pct: 25 },
  { label: 'Fair', color: '#f59e0b', pct: 45 },
  { label: 'Good', color: '#84cc16', pct: 65 },
  { label: 'Strong', color: '#22c55e', pct: 80 },
  { label: 'Very Strong', color: '#10b981', pct: 95 },
  { label: 'Excellent', color: '#06b6d4', pct: 100 },
];

export function passwordStrength(pwd: string): StrengthResult {
  if (!pwd) {
    return { score: 0, label: 'None', color: 'var(--t5)', pct: 0 };
  }
  let score = 0;
  if (pwd.length >= 8) score++;
  if (pwd.length >= 12) score++;
  if (pwd.length >= 16) score++;
  if (/[a-z]/.test(pwd)) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/[0-9]/.test(pwd)) score++;
  if (/[^a-zA-Z0-9]/.test(pwd)) score++;
  if (pwd.length >= 20) score++;

  const level = LEVELS[Math.min(score, LEVELS.length - 1)];
  return { score, ...level };
}
