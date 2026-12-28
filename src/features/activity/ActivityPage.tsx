import { Activity } from 'lucide-react';
import { useVault } from '@/hooks/useVault';

export function ActivityPage() {
  const { activityLog } = useVault();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight" style={{ fontFamily: 'var(--font-head)' }}>
        Activity Log
      </h1>
      <div className="glass-panel rounded-2xl p-6">
        {activityLog.length === 0 ? (
          <div className="py-10 text-center text-[var(--t3)] flex flex-col items-center gap-2">
            <Activity className="w-7 h-7" />
            <p className="text-xs font-mono">No activity recorded yet</p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--b1)]">
            {activityLog.map((item, i) => (
              <div key={i} className="py-3 flex items-center justify-between text-sm">
                <span className="text-[var(--t1)]">{item.text}</span>
                <span className="text-xs font-mono text-[var(--t3)]">{item.time}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
