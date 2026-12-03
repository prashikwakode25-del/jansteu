import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import type { Language, UserProfile } from '../types';
import { useApp } from './AppContext';

const BOOTSTRAPPED_ADMIN_EMAIL = 'prashikwakode25@gmail.com';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (name: string, email: string, password: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  updatePreferredLanguage: (lang: Language) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function tsToIso(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { language, setLanguage } = useApp();
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const syncUserDocument = async (fbUser: User): Promise<UserProfile> => {
    const userRef = doc(db, 'users', fbUser.uid);
    const privateRef = doc(db, 'users', fbUser.uid, 'private', 'info');
    let snap;
    try {
      snap = await getDoc(userRef);
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, `users/${fbUser.uid}`);
    }

    const isBootstrappedAdmin =
      fbUser.email === BOOTSTRAPPED_ADMIN_EMAIL && fbUser.emailVerified;

    let adminDocExists = false;
    try {
      const adminSnap = await getDoc(doc(db, 'admins', fbUser.uid));
      adminDocExists = adminSnap.exists();
    } catch {
      adminDocExists = false;
    }

    const effectiveRole: 'citizen' | 'admin' =
      isBootstrappedAdmin || adminDocExists ? 'admin' : 'citizen';

    if (!snap.exists()) {
      const displayName =
        fbUser.displayName?.trim() ||
        fbUser.email?.split('@')[0] ||
        'Pune Citizen';
      const newDoc: Record<string, unknown> = {
        uid: fbUser.uid,
        displayName: displayName.slice(0, 100),
        role: effectiveRole,
        preferredLanguage: language,
        reportsCount: 0,
        supportedCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (fbUser.photoURL) {
        newDoc.photoURL = fbUser.photoURL.slice(0, 1000);
      }

      try {
        await setDoc(userRef, newDoc);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${fbUser.uid}`);
      }

      if (fbUser.email) {
        try {
          await setDoc(privateRef, {
            uid: fbUser.uid,
            email: fbUser.email.slice(0, 254),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(
            err,
            OperationType.CREATE,
            `users/${fbUser.uid}/private/info`
          );
        }
      }

      const nowIso = new Date().toISOString();
      return {
        uid: fbUser.uid,
        displayName,
        email: fbUser.email ?? undefined,
        photoURL: fbUser.photoURL ?? undefined,
        role: effectiveRole,
        preferredLanguage: language,
        reportsCount: 0,
        supportedCount: 0,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
    }

    const data = snap.data();
    const prefLang =
      data.preferredLanguage === 'hi' ||
      data.preferredLanguage === 'mr' ||
      data.preferredLanguage === 'en'
        ? (data.preferredLanguage as Language)
        : language;

    setLanguage(prefLang);

    return {
      uid: fbUser.uid,
      displayName: String(data.displayName || fbUser.displayName || 'Citizen'),
      email: fbUser.email ?? undefined,
      photoURL: data.photoURL ? String(data.photoURL) : fbUser.photoURL ?? undefined,
      role:
        data.role === 'admin' || isBootstrappedAdmin || adminDocExists
          ? 'admin'
          : 'citizen',
      preferredLanguage: prefLang,
      reportsCount: Number(data.reportsCount ?? 0),
      supportedCount: Number(data.supportedCount ?? 0),
      createdAt: tsToIso(data.createdAt),
      updatedAt: tsToIso(data.updatedAt),
    };
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser);
      if (fbUser) {
        try {
          const loaded = await syncUserDocument(fbUser);
          setProfile(loaded);
        } catch (err) {
          console.error('Profile sync error:', err);
          setProfile({
            uid: fbUser.uid,
            displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Citizen',
            email: fbUser.email ?? undefined,
            photoURL: fbUser.photoURL ?? undefined,
            role:
              fbUser.email === BOOTSTRAPPED_ADMIN_EMAIL && fbUser.emailVerified
                ? 'admin'
                : 'citizen',
            preferredLanguage: language,
            reportsCount: 0,
            supportedCount: 0,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const signInWithGoogle = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const signInWithEmail = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  };

  const signUpWithEmail = async (name: string, email: string, password: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    await updateProfile(cred.user, { displayName: name.trim() });
    try {
      await sendEmailVerification(cred.user);
    } catch {
      // Non-fatal if verification email rate-limited
    }
    const loaded = await syncUserDocument(cred.user);
    setProfile(loaded);
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  };

  const logout = async () => {
    await signOut(auth);
    setProfile(null);
  };

  const updatePreferredLanguage = async (lang: Language) => {
    setLanguage(lang);
    if (!user) return;
    const userRef = doc(db, 'users', user.uid);
    try {
      await updateDoc(userRef, {
        preferredLanguage: lang,
        updatedAt: serverTimestamp(),
      });
      setProfile((prev) => (prev ? { ...prev, preferredLanguage: lang } : prev));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
    }
  };

  const refreshProfile = async () => {
    if (!user) return;
    const loaded = await syncUserDocument(user);
    setProfile(loaded);
  };

  const isAdmin = Boolean(
    profile?.role === 'admin' ||
      (user?.email === BOOTSTRAPPED_ADMIN_EMAIL && user?.emailVerified)
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isAdmin,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        resetPassword,
        logout,
        updatePreferredLanguage,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
