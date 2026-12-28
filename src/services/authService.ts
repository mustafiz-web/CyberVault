import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type Unsubscribe,
  type User,
} from 'firebase/auth';
import { auth, firebaseReady } from '@/config/firebase';
import type { User as AuthUser } from '@/types/auth';

function toAuthUser(user: User): AuthUser {
  return { uid: user.uid, email: user.email ?? '' };
}

export const authService = {
  isReady(): boolean {
    return firebaseReady;
  },

  async signIn(email: string, password: string): Promise<AuthUser> {
    if (!firebaseReady) {
      throw new Error('Firebase authentication is unavailable. Please check your connection and configuration.');
    }
    const cred = await signInWithEmailAndPassword(auth, email, password);
    return toAuthUser(cred.user);
  },

  async register(email: string, password: string): Promise<AuthUser> {
    if (!firebaseReady) {
      throw new Error('Firebase authentication is unavailable. Please check your connection and configuration.');
    }
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    return toAuthUser(cred.user);
  },

  async signInWithGoogle(): Promise<AuthUser> {
    if (!firebaseReady) {
      throw new Error('Firebase authentication is unavailable. Please check your connection and configuration.');
    }
    const provider = new GoogleAuthProvider();
    provider.addScope('email');
    provider.addScope('profile');
    provider.setCustomParameters({ prompt: 'select_account' });
    const result = await signInWithPopup(auth, provider);
    return toAuthUser(result.user);
  },

  async signOut(): Promise<void> {
    if (firebaseReady) {
      await signOut(auth);
    }
  },

  onAuthChange(cb: (user: AuthUser | null) => void): Unsubscribe {
    if (!firebaseReady) {
      return () => {};
    }
    return onAuthStateChanged(auth, (user) => {
      cb(user ? toAuthUser(user) : null);
    });
  },
};
