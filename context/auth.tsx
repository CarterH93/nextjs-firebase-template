"use client";

import { auth } from "@/firebase/client";
import {
  createUserWithEmailAndPassword,
  deleteUser,
  getAdditionalUserInfo,
  GoogleAuthProvider,
  fetchSignInMethodsForEmail,
  linkWithPopup,
  onIdTokenChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  unlink,
  type User,
  type UserCredential,
} from "firebase/auth";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  clearSession,
  createSession,
  getAuthAccountConflict,
  recordAuthAccount,
} from "./actions";

type AuthContextType = {
  currentUser: User | null;
  isAuthReady: boolean;
  logout: () => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  registerWithGoogle: () => Promise<void>;
  linkWithGoogle: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (email: string, password: string) => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

function createGoogleProvider(email?: string) {
  const provider = new GoogleAuthProvider();

  if (email) {
    provider.setCustomParameters({ login_hint: email });
  }

  return provider;
}

function createAuthError(code: string, message: string) {
  const error = new Error(message) as Error & { code: string };
  error.code = code;
  return error;
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function getLinkedGoogleEmail(userCredential: UserCredential) {
  const profileEmail = getAdditionalUserInfo(userCredential)?.profile?.email;

  if (typeof profileEmail === "string") {
    return profileEmail;
  }

  return userCredential.user.providerData.find(
    (provider) => provider.providerId === GoogleAuthProvider.PROVIDER_ID,
  )?.email;
}

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);

  const syncServerSession = useCallback(async (user: User) => {
    const tokenResult = await user.getIdTokenResult();
    await createSession({ idToken: tokenResult.token });
    return tokenResult.token;
  }, []);

  useEffect(() => {
    const unsubscribe = onIdTokenChanged(auth, async (user) => {
      setCurrentUser(user ?? null);

      if (user) {
        try {
          await syncServerSession(user);
        } catch (error) {
          console.error("Failed to sync Firebase session", error);
          setCurrentUser(null);
          await auth.signOut();
          await clearSession();
        } finally {
          setIsAuthReady(true);
        }
      } else {
        try {
          await clearSession();
        } finally {
          setIsAuthReady(true);
        }
      }
    });

    return () => unsubscribe();
  }, [syncServerSession]);

  const logout = useCallback(async () => {
    await auth.signOut();
    await clearSession();
  }, []);

  const linkWithGoogle = useCallback(async () => {
    const user = auth.currentUser;

    if (!user) {
      throw createAuthError(
        "auth/no-current-user",
        "You must be signed in to connect Google",
      );
    }

    if (!user.email) {
      throw createAuthError(
        "auth/missing-account-email",
        "Your account needs an email before connecting Google",
      );
    }

    const expectedEmail = normalizeEmail(user.email);
    const provider = createGoogleProvider(expectedEmail);
    const userCredential = await linkWithPopup(user, provider);
    const googleEmail = getLinkedGoogleEmail(userCredential);

    if (!googleEmail || normalizeEmail(googleEmail) !== expectedEmail) {
      try {
        const rolledBackUser = await unlink(
          userCredential.user,
          GoogleAuthProvider.PROVIDER_ID,
        );
        await rolledBackUser.reload();
        await syncServerSession(rolledBackUser);
      } catch (rollbackError) {
        console.error(
          "Failed to roll back mismatched Google link",
          rollbackError,
        );
      }

      throw createAuthError(
        "auth/google-email-mismatch",
        "Use the Google account with the same email address as this account",
      );
    }

    try {
      await userCredential.user.reload();
      const idToken = await syncServerSession(userCredential.user);
      await recordAuthAccount({ idToken });
    } catch (error) {
      await auth.signOut();
      await clearSession();
      throw error;
    }
  }, [syncServerSession]);

  const loginWithGoogle = useCallback(async () => {
    if (auth.currentUser) {
      await linkWithGoogle();
      return;
    }

    const provider = createGoogleProvider();
    const userCredential = await signInWithPopup(auth, provider);
    const idToken = await userCredential.user.getIdToken();
    const conflict = await getAuthAccountConflict({ idToken });

    if (conflict) {
      const isNewUser = getAdditionalUserInfo(userCredential)?.isNewUser;

      try {
        if (isNewUser) {
          await deleteUser(userCredential.user);
        }
      } catch (rollbackError) {
        console.error(
          "Failed to roll back blocked Google sign-in",
          rollbackError,
        );
      } finally {
        await auth.signOut();
        await clearSession();
      }

      throw createAuthError(
        "auth/account-conflict",
        "Sign in with your existing account before connecting Google",
      );
    }

    try {
      await syncServerSession(userCredential.user);
      await recordAuthAccount({ idToken });
    } catch (error) {
      await auth.signOut();
      await clearSession();
      throw error;
    }
  }, [linkWithGoogle, syncServerSession]);

  const registerWithGoogle = useCallback(async () => {
    if (auth.currentUser) {
      throw createAuthError(
        "auth/account-conflict",
        "An account already exists for this email address",
      );
    }

    const provider = createGoogleProvider();
    const userCredential = await signInWithPopup(auth, provider);
    const idToken = await userCredential.user.getIdToken();
    const email = userCredential.user.email;

    if (email) {
      const signInMethods = await fetchSignInMethodsForEmail(auth, email);
      const hasExistingNonGoogleAccount = signInMethods.some(
        (method) => method !== GoogleAuthProvider.PROVIDER_ID,
      );

      if (hasExistingNonGoogleAccount) {
        const isNewUser = getAdditionalUserInfo(userCredential)?.isNewUser;

        try {
          if (isNewUser) {
            await deleteUser(userCredential.user);
          }
        } catch (rollbackError) {
          console.error(
            "Failed to roll back blocked Google sign-up",
            rollbackError,
          );
        } finally {
          await auth.signOut();
          await clearSession();
        }

        throw createAuthError(
          "auth/account-conflict",
          "An account already exists for this email address",
        );
      }
    }

    const conflict = await getAuthAccountConflict({ idToken });

    if (conflict) {
      const isNewUser = getAdditionalUserInfo(userCredential)?.isNewUser;

      try {
        if (isNewUser) {
          await deleteUser(userCredential.user);
        }
      } catch (rollbackError) {
        console.error(
          "Failed to roll back blocked Google sign-up",
          rollbackError,
        );
      } finally {
        await auth.signOut();
        await clearSession();
      }

      throw createAuthError(
        "auth/account-conflict",
        "An account already exists for this email address",
      );
    }

    try {
      await syncServerSession(userCredential.user);
      await recordAuthAccount({ idToken });
    } catch (error) {
      await auth.signOut();
      await clearSession();
      throw error;
    }
  }, [syncServerSession]);

  const loginWithEmail = useCallback(async (email: string, password: string) => {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email,
      password,
    );
    try {
      const idToken = await syncServerSession(userCredential.user);
      await recordAuthAccount({ idToken });
    } catch (error) {
      await auth.signOut();
      await clearSession();
      throw error;
    }
  }, [syncServerSession]);

  const registerWithEmail = useCallback(
    async (email: string, password: string) => {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password,
      );

      try {
        const idToken = await syncServerSession(userCredential.user);
        await recordAuthAccount({ idToken });
      } catch (error) {
        await auth.signOut();
        await clearSession();
        throw error;
      }
    },
    [syncServerSession],
  );

  const value = useMemo(
    () => ({
      currentUser,
      isAuthReady,
      logout,
      loginWithGoogle,
      registerWithGoogle,
      linkWithGoogle,
      loginWithEmail,
      registerWithEmail,
    }),
    [
      currentUser,
      isAuthReady,
      linkWithGoogle,
      loginWithEmail,
      loginWithGoogle,
      logout,
      registerWithEmail,
      registerWithGoogle,
    ],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
};
