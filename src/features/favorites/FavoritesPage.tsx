import { Star } from 'lucide-react';
import { useClipboard } from '@/hooks/useClipboard';
import { useVault } from '@/hooks/useVault';
import { useToast } from '@/components/feedback/ToastContext';
import { PasswordCard } from '@/features/passwords/PasswordCard';
import type { PasswordEntry } from '@/types/password';

export function FavoritesPage() {
  const { passwords, settings, savePasswords, addActivity } = useVault();
  const { copy } = useClipboard(settings.clipboard);
  const { toast } = useToast();

  const favs = passwords.filter((p) => p.favorite);

  const handleCopy = async (entry: PasswordEntry) => {
    if (await copy(entry._pwd)) {
      addActivity('copy', `Copied: ${entry.name}`);
      toast(`Password copied — clears in ${settings.clipboard}s`, 'success');
    }
  };

  const handleToggleFav = async (entry: PasswordEntry) => {
    await savePasswords(passwords.map((p) => (p.id === entry.id ? { ...p, favorite: !p.favorite } : p)));
    toast('Removed from favorites', 'info');
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight" style={{ fontFamily: 'var(--font-head)' }}>
        Favorites
      </h1>
      {favs.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center text-[var(--t3)] flex flex-col items-center gap-2">
          <Star className="w-8 h-8 text-[var(--amber)]" />
          <p className="text-sm">No favorite passwords yet. Star entries in your vault to see them here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {favs.map((entry) => (
            <PasswordCard
              key={entry.id}
              entry={entry}
              onCopy={handleCopy}
              onEdit={() => {}}
              onDelete={() => {}}
              onToggleFav={handleToggleFav}
            />
          ))}
        </div>
      )}
    </div>
  );
}
