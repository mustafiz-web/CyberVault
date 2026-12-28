export const APP_NAME = 'CyberVault Pro';
export const PBKDF2_ITERATIONS = 310_000;
export const LEGACY_PBKDF2_ITERATIONS = 100_000;
export const AES_GCM_IV_BYTES = 12;
export const SALT_BYTES = 32;
export const MAX_FAILED_ATTEMPTS = 5;
export const MAX_ACTIVITY_LOG = 200;
export const REVEAL_TIMEOUT_MS = 15_000;

export const DEFAULT_SETTINGS = {
  autolock: 300,
  clipboard: 30,
  blur: true,
} as const;

export const RATE_LIMIT_BACKOFF_MS = [0, 1000, 3000, 8000, 20000, 60000] as const;

export const STORAGE_KEYS = {
  theme: 'cv_theme',
  deviceId: 'cv_device_id',
  userSalt: (uid: string) => `cv_${uid}_salt`,
  userMaster: (uid: string) => `cv_${uid}_master`,
  userVault: (uid: string) => `cv_${uid}_vault`,
  userLog: (uid: string) => `cv_${uid}_log`,
  userDevice: (uid: string) => `cv_${uid}_device`,
  userSettings: (uid: string) => `cv_settings_${uid}`,
} as const;

export const FIRESTORE_COLLECTIONS = {
  masterKeys: 'masterKeys',
  vaults: 'vaults',
} as const;
