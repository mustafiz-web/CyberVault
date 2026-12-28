export const ENV = {
  isLocalhost: ['localhost', '127.0.0.1', ''].includes(window.location.hostname),
  isDev: import.meta.env.DEV,
  isProd: import.meta.env.PROD,
  hibpApiBase: 'https://api.pwnedpasswords.com/range',
} as const;

export function validateEnvironment(): { valid: boolean; missing: string[] } {
  const required = [
    'VITE_FIREBASE_API_KEY',
    'VITE_FIREBASE_AUTH_DOMAIN',
    'VITE_FIREBASE_PROJECT_ID',
    'VITE_FIREBASE_APP_ID',
  ] as const;

  const missing = required.filter((key) => !import.meta.env[key]);
  return { valid: missing.length === 0, missing };
}
