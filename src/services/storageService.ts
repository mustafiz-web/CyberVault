import { DEFAULT_SETTINGS, STORAGE_KEYS } from '@/config/constants';
import type { ThemeMode, UserSettings } from '@/types/settings';

export const storageService = {
  getTheme(): ThemeMode {
    const saved = localStorage.getItem(STORAGE_KEYS.theme);
    return saved === 'light' ? 'light' : 'dark';
  },

  setTheme(theme: ThemeMode): void {
    localStorage.setItem(STORAGE_KEYS.theme, theme);
    document.documentElement.setAttribute('data-theme', theme);
  },

  getDeviceId(): string | null {
    return localStorage.getItem(STORAGE_KEYS.deviceId);
  },

  setDeviceId(id: string): void {
    localStorage.setItem(STORAGE_KEYS.deviceId, id);
  },

  getUserDevice(uid: string): string | null {
    return localStorage.getItem(STORAGE_KEYS.userDevice(uid));
  },

  setUserDevice(uid: string, fp: string): void {
    localStorage.setItem(STORAGE_KEYS.userDevice(uid), fp);
  },

  getSalt(uid: string): string | null {
    return localStorage.getItem(STORAGE_KEYS.userSalt(uid));
  },

  setSalt(uid: string, salt: string): void {
    localStorage.setItem(STORAGE_KEYS.userSalt(uid), salt);
  },

  getMasterHash(uid: string): string | null {
    return localStorage.getItem(STORAGE_KEYS.userMaster(uid));
  },

  setMasterHash(uid: string, hash: string): void {
    localStorage.setItem(STORAGE_KEYS.userMaster(uid), hash);
  },

  getEncryptedVault(uid: string): string | null {
    return localStorage.getItem(STORAGE_KEYS.userVault(uid));
  },

  setEncryptedVault(uid: string, encVault: string): void {
    localStorage.setItem(STORAGE_KEYS.userVault(uid), encVault);
  },

  getEncryptedLog(uid: string): string | null {
    return localStorage.getItem(STORAGE_KEYS.userLog(uid));
  },

  setEncryptedLog(uid: string, encLog: string): void {
    localStorage.setItem(STORAGE_KEYS.userLog(uid), encLog);
  },

  clearUserVaultData(uid: string): void {
    localStorage.removeItem(STORAGE_KEYS.userVault(uid));
    localStorage.removeItem(STORAGE_KEYS.userLog(uid));
  },

  getSettings(uid: string): UserSettings {
    const raw = localStorage.getItem(STORAGE_KEYS.userSettings(uid));
    if (!raw) return { ...DEFAULT_SETTINGS };
    try {
      return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<UserSettings>) };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  },

  saveSettings(uid: string, settings: UserSettings): void {
    localStorage.setItem(STORAGE_KEYS.userSettings(uid), JSON.stringify(settings));
  },
};
