"use server";

import { auth, firestore } from "@/firebase/server";
import { clearSessionCookie, setSessionCookie } from "@/firebase/session";
import { FieldValue } from "firebase-admin/firestore";

type AuthAccountData = {
  email?: unknown;
  uid?: unknown;
};

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function authAccountRef(email: string) {
  return firestore
    .collection("authAccounts")
    .doc(encodeURIComponent(normalizeEmail(email)));
}

async function verifyTokenEmail(idToken: string) {
  const decodedToken = await auth.verifyIdToken(idToken, true);

  if (!decodedToken.email) {
    throw new Error("Authenticated user is missing an email address");
  }

  return {
    email: normalizeEmail(decodedToken.email),
    uid: decodedToken.uid,
  };
}

function getStoredAccountUid(account: AuthAccountData | undefined) {
  if (typeof account?.uid === "string") {
    return account.uid;
  }

  return undefined;
}

export const clearSession = async () => {
  await clearSessionCookie();
};

export const createSession = async ({ idToken }: { idToken: string }) => {
  await setSessionCookie(idToken);
};

export const recordAuthAccount = async ({ idToken }: { idToken: string }) => {
  const { email, uid } = await verifyTokenEmail(idToken);
  const accountRef = authAccountRef(email);

  await firestore.runTransaction(async (transaction) => {
    const accountSnapshot = await transaction.get(accountRef);
    const account = accountSnapshot.data() as AuthAccountData | undefined;
    const storedUid = getStoredAccountUid(account);

    if (storedUid && storedUid !== uid) {
      throw new Error("Account already exists for this email address");
    }

    transaction.set(
      accountRef,
      {
        email,
        uid,
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );
  });
};

export const getAuthAccountConflict = async ({
  idToken,
}: {
  idToken: string;
}) => {
  const { email, uid } = await verifyTokenEmail(idToken);
  const accountSnapshot = await authAccountRef(email).get();
  const account = accountSnapshot.data() as AuthAccountData | undefined;
  const storedUid = getStoredAccountUid(account);

  if (storedUid && storedUid !== uid) {
    return { uid: storedUid };
  }

  return null;
};
