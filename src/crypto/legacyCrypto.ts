import CryptoJS from 'crypto-js';

export function legacyDeriveKey(pwd: string, uid: string): string {
  return CryptoJS.PBKDF2(pwd, uid, {
    keySize: 256 / 32,
    iterations: 100000,
    hasher: CryptoJS.algo.SHA256,
  }).toString();
}

export function legacyHashCheck(legacyKey: string): string {
  return CryptoJS.SHA256(legacyKey + 'CyberVault_LegacyCheck').toString();
}

export function legacyDecrypt<T>(ciphertext: string, key: string): T | null {
  try {
    const bytes = CryptoJS.AES.decrypt(ciphertext, key);
    const utf8 = bytes.toString(CryptoJS.enc.Utf8);
    if (!utf8) return null;
    return JSON.parse(utf8) as T;
  } catch {
    return null;
  }
}

export function legacyEncrypt<T>(data: T, key: string): string {
  return CryptoJS.AES.encrypt(JSON.stringify(data), key).toString();
}
