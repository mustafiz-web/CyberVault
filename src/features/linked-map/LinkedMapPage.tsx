import { Link2, Network } from 'lucide-react';
import { useVault } from '@/hooks/useVault';

export function LinkedMapPage() {
  const { passwords } = useVault();
  const withLinks = passwords.filter((p) => p.linked && p.linked.length > 0);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight" style={{ fontFamily: 'var(--font-head)' }}>
        Account Binding Map
      </h1>
      {withLinks.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center text-[var(--t3)] flex flex-col items-center gap-2">
          <Network className="w-8 h-8 text-[var(--cyan)]" />
          <p className="text-sm">No linked accounts yet. Add linked platforms to password entries to visualize bindings.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {withLinks.map((p) => (
            <div key={p.id} className="glass-card rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-base" style={{ fontFamily: 'var(--font-head)' }}>{p.name}</h3>
                  <p className="text-xs font-mono text-[var(--t3)]">{p.email}</p>
                </div>
                <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-[var(--amber-light)] text-[var(--amber)]">
                  {p.linked.length} AT RISK
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {p.linked.map((l) => (
                  <span key={l} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[var(--surface-2)] border border-[var(--b2)] text-xs">
                    <Link2 className="w-3.5 h-3.5 text-[var(--violet-mid)]" /> {l}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
