import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  auth,
  testConnection,
  signInWithGoogle as firebaseSignInWithGoogle,
  signInAdminWithEmail as firebaseSignInAdminWithEmail,
  signOutUser,
  ensureUserProfile,
  checkIsAdminRecord,
  fetchSavedPackages,
  savePackage,
  removeSavedPackage,
  type UserProfileRecord,
  type SavedPackageRecord,
} from '../lib/firebase';

interface AuthContextValue {
  user: User | null;
  profile: UserProfileRecord | null;
  authReady: boolean;
  isAdmin: boolean;
  savedPackages: SavedPackageRecord[];
  authLoading: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<User | null>;
  signInAdminWithEmail: (email: string, password: string) => Promise<User | null>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  refreshSavedPackages: () => Promise<void>;
  toggleSavedPackage: (item: {
    itemId: string;
    title: string;
    category: 'pricing' | 'service';
    priceLabel?: string;
  }) => Promise<boolean>;
  isPackageSaved: (itemId: string) => boolean;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfileRecord | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [savedPackages, setSavedPackages] = useState<SavedPackageRecord[]>([]);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    void testConnection();
  }, []);

  const hydrateUserData = useCallback(async (activeUser: User) => {
    try {
      const [userProfile, adminStatus, saved] = await Promise.all([
        ensureUserProfile(activeUser),
        checkIsAdminRecord(activeUser),
        fetchSavedPackages(activeUser.uid).catch(() => [] as SavedPackageRecord[]),
      ]);
      setProfile(userProfile);
      setIsAdmin(adminStatus);
      setSavedPackages(saved);
    } catch (err) {
      console.error('Failed to hydrate user data:', err);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        await hydrateUserData(nextUser);
      } else {
        setProfile(null);
        setIsAdmin(false);
        setSavedPackages([]);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [hydrateUserData]);

  const signInWithGoogle = useCallback(async (): Promise<User | null> => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const loggedIn = await firebaseSignInWithGoogle();
      setUser(loggedIn);
      await hydrateUserData(loggedIn);
      return loggedIn;
    } catch (err) {
      const msg =
        err instanceof Error && err.message.includes('popup-closed-by-user')
          ? 'Sign-in was cancelled before completing.'
          : err instanceof Error
            ? err.message
            : 'Unable to sign in with Google right now.';
      setAuthError(msg);
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, [hydrateUserData]);

  const signInAdminWithEmail = useCallback(
    async (email: string, password: string): Promise<User | null> => {
      setAuthLoading(true);
      setAuthError(null);
      try {
        const loggedIn = await firebaseSignInAdminWithEmail(email, password);
        setUser(loggedIn);
        await hydrateUserData(loggedIn);
        return loggedIn;
      } catch (err) {
        const raw = err instanceof Error ? err.message : '';
        let msg = raw || 'Unable to sign in right now.';
        if (
          raw.includes('auth/invalid-credential') ||
          raw.includes('auth/wrong-password') ||
          raw.includes('auth/user-not-found')
        ) {
          msg = 'Invalid admin email or password.';
        } else if (raw.includes('auth/operation-not-allowed')) {
          msg =
            'Email/Password sign-in is not yet enabled in Firebase Console. Use Google sign-in with howercommerce@gmail.com or enable Email/Password auth.';
        } else if (raw.includes('auth/too-many-requests')) {
          msg = 'Too many attempts. Please wait a moment and try again.';
        }
        setAuthError(msg);
        return null;
      } finally {
        setAuthLoading(false);
      }
    },
    [hydrateUserData]
  );

  const logout = useCallback(async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signOutUser();
      setUser(null);
      setProfile(null);
      setIsAdmin(false);
      setSavedPackages([]);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to sign out.');
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!user) return;
    const updated = await ensureUserProfile(user);
    setProfile(updated);
  }, [user]);

  const refreshSavedPackages = useCallback(async () => {
    if (!user) return;
    const list = await fetchSavedPackages(user.uid);
    setSavedPackages(list);
  }, [user]);

  const isPackageSaved = useCallback(
    (itemId: string) => savedPackages.some((pkg) => pkg.itemId === itemId),
    [savedPackages]
  );

  const toggleSavedPackage = useCallback(
    async (item: {
      itemId: string;
      title: string;
      category: 'pricing' | 'service';
      priceLabel?: string;
    }): Promise<boolean> => {
      if (!user) {
        const loggedIn = await signInWithGoogle();
        if (!loggedIn) return false;
        await savePackage(loggedIn.uid, item);
        const list = await fetchSavedPackages(loggedIn.uid);
        setSavedPackages(list);
        return true;
      }

      const alreadySaved = savedPackages.some((pkg) => pkg.itemId === item.itemId);
      if (alreadySaved) {
        await removeSavedPackage(user.uid, item.itemId);
        setSavedPackages((prev) => prev.filter((pkg) => pkg.itemId !== item.itemId));
        return false;
      } else {
        await savePackage(user.uid, item);
        const list = await fetchSavedPackages(user.uid);
        setSavedPackages(list);
        return true;
      }
    },
    [user, savedPackages, signInWithGoogle]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authReady,
        isAdmin,
        savedPackages,
        authLoading,
        authError,
        signInWithGoogle,
        signInAdminWithEmail,
        logout,
        refreshProfile,
        refreshSavedPackages,
        toggleSavedPackage,
        isPackageSaved,
        clearAuthError: () => setAuthError(null),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
