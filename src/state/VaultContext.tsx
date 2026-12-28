import { createContext, useCallback, useState, type ReactNode } from 'react';
import { DEFAULT_SETTINGS, MAX_ACTIVITY_LOG } from '@/config/constants';
import { storageService } from '@/services/storageService';
import { syncService } from '@/services/syncService';
import type { PasswordEntry } from '@/types/password';
import type { UserSettings } from '@/types/settings';
import type { ActivityLogEntry } from '@/types/vault';
import { useAuth } from './AuthContext';

export interface VaultContextValue {
  vaultLocked: boolean;
  masterCryptoKey: CryptoKey | null;
  passwords: PasswordEntry[];
  activityLog: ActivityLogEntry[];
  settings: UserSettings;
  unlockWithKey: (key: CryptoKey, entries: PasswordEntry[], logs: ActivityLogEntry[]) => void;
  lockVault: () => void;
  savePasswords: (entries: PasswordEntry[]) => Promise<void>;
  addActivity: (type: ActivityLogEntry['type'], text: string) => void;
  updateSettings: (next: Partial<UserSettings>) => void;
}

export const VaultContext = createContext<VaultContextValue | null>(null);

export function VaultProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [vaultLocked, setVaultLocked] = useState(true);
  const [masterCryptoKey, setMasterCryptoKey] = useState<CryptoKey | null>(null);
  const [passwords, setPasswords] = useState<PasswordEntry[]>([]);
  const [activityLog, setActivityLog] = useState<ActivityLogEntry[]>([]);
  const [settings, setSettings] = useState<UserSettings>({ ...DEFAULT_SETTINGS });

  const unlockWithKey = useCallback(
    (key: CryptoKey, entries: PasswordEntry[], logs: ActivityLogEntry[]) => {
      setMasterCryptoKey(key);
      setPasswords(entries);
      setActivityLog(logs);
      if (user) {
        setSettings(storageService.getSettings(user.uid));
      }
      setVaultLocked(false);
    },
    [user]
  );

  const lockVault = useCallback(() => {
    setMasterCryptoKey(null);
    setPasswords([]);
    setActivityLog([]);
    setVaultLocked(true);
  }, []);

  const savePasswords = useCallback(
    async (entries: PasswordEntry[]) => {
      setPasswords(entries);
      if (user && masterCryptoKey) {
        await syncService.pushToCloud(user.uid, user.email, '', entries, masterCryptoKey);
      }
    },
    [user, masterCryptoKey]
  );

  const addActivity = useCallback((type: ActivityLogEntry['type'], text: string) => {
    setActivityLog((prev) =>
      [{ type, text, time: new Date().toLocaleString() }, ...prev].slice(0, MAX_ACTIVITY_LOG)
    );
  }, []);

  const updateSettings = useCallback(
    (next: Partial<UserSettings>) => {
      setSettings((prev) => {
        const merged = { ...prev, ...next };
        if (user) {
          storageService.saveSettings(user.uid, merged);
        }
        return merged;
      });
    },
    [user]
  );

  return (
    <VaultContext.Provider
      value={{
        vaultLocked,
        masterCryptoKey,
        passwords,
        activityLog,
        settings,
        unlockWithKey,
        lockVault,
        savePasswords,
        addActivity,
        updateSettings,
      }}
    >
      {children}
    </VaultContext.Provider>
  );
}
