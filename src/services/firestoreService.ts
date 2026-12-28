import { deleteDoc, doc, getDoc, setDoc } from 'firebase/firestore';
import { FIRESTORE_COLLECTIONS } from '@/config/constants';
import { db, firebaseReady } from '@/config/firebase';
import type { MasterKeyDocument, VaultDocument } from '@/types/firebase';

export const firestoreService = {
  async saveMasterKey(uid: string, salt: string, masterHash: string): Promise<void> {
    if (!firebaseReady || !uid) return;
    const payload: MasterKeyDocument = { salt, masterHash, updatedAt: Date.now() };
    await setDoc(doc(db, FIRESTORE_COLLECTIONS.masterKeys, uid), payload);
  },

  async loadMasterKey(uid: string): Promise<{ salt: string; masterHash: string } | null> {
    if (!firebaseReady || !uid) return null;
    const snap = await getDoc(doc(db, FIRESTORE_COLLECTIONS.masterKeys, uid));
    if (!snap.exists()) return null;
    const data = snap.data() as Partial<MasterKeyDocument>;
    if (data.salt && data.masterHash) {
      return { salt: data.salt, masterHash: data.masterHash };
    }
    return null;
  },

  async saveVault(uid: string, payload: VaultDocument): Promise<void> {
    if (!firebaseReady || !uid) return;
    await setDoc(doc(db, FIRESTORE_COLLECTIONS.vaults, uid), payload);
  },

  async loadVault(uid: string): Promise<string | null> {
    if (!firebaseReady || !uid) return null;
    const snap = await getDoc(doc(db, FIRESTORE_COLLECTIONS.vaults, uid));
    if (!snap.exists()) return null;
    const data = snap.data() as Partial<VaultDocument>;
    return typeof data.vault === 'string' ? data.vault : null;
  },

  async deleteVault(uid: string): Promise<void> {
    if (!firebaseReady || !uid) return;
    await deleteDoc(doc(db, FIRESTORE_COLLECTIONS.vaults, uid));
  },
};
