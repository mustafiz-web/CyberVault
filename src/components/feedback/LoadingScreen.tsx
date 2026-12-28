export function LoadingScreen({ message = 'Loading CyberVault…' }: { message?: string }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-[var(--bg)] text-[var(--t2)]">
      <div className="w-8 h-8 rounded-full border-2 border-[var(--violet)] border-t-transparent animate-spin" />
      <p className="text-sm font-mono">{message}</p>
    </div>
  );
}
