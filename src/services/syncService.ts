import { legacyDecrypt } from '@/crypto/legacyCrypto';
import { WC } from '@/crypto/webCrypto';
import type { PasswordEntry } from '@/types/password';
import { firestoreService } from './firestoreService';
import { storageService } from './storageService';

export const syncService = {
  async decryptVaultBlob(
    raw: string,
    cryptoKey: CryptoKey,
    legacyKey: string | null
  ): Promise<PasswordEntry[] | null> {
    const dec = await WC.decrypt<PasswordEntry[]>(raw, cryptoKey);
    if (dec && Array.isArray(dec)) return dec;
    if (legacyKey) {
      const legacy = legacyDecrypt<PasswordEntry[]>(raw, legacyKey);
      if (legacy && Array.isArray(legacy)) return legacy;
    }
    return null;
  },

  async pullFromCloud(
    uid: string,
    cryptoKey: CryptoKey,
    legacyKey: string | null
  ): Promise<PasswordEntry[] | null> {
    const raw = await firestoreService.loadVault(uid);
    if (!raw) return null;
    const entries = await this.decryptVaultBlob(raw, cryptoKey, legacyKey);
    if (entries) {
      storageService.setEncryptedVault(uid, raw);
    }
    return entries;
  },

  async pushToCloud(
    uid: string,
    email: string,
    deviceFP: string,
    entries: PasswordEntry[],
    cryptoKey: CryptoKey
  ): Promise<void> {
    const encVault = await WC.encrypt(entries, cryptoKey);
    storageService.setEncryptedVault(uid, encVault);
    await firestoreService.saveVault(uid, {
      vault: encVault,
      updatedAt: Date.now(),
      userEmail: email,
      deviceFP,
    });
  },
};
