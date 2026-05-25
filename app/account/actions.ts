"use server";

import { auth, firestore } from "@/firebase/server";
import { clearSessionCookie, verifySessionCookie } from "@/firebase/session";
import type { DecodedIdToken } from "firebase-admin/auth";

const DELETE_BATCH_SIZE = 450;
const RECENT_AUTH_MAX_AGE_SECONDS = 5 * 60;

async function getUserOwnedDocumentRefs(collectionName: string, uid: string) {
  const snapshot = await firestore
    .collection(collectionName)
    .where("ownerUid", "==", uid)
    .get();

  return snapshot.docs.map((document) => document.ref);
}

async function deleteDocumentRefs(
  refs: FirebaseFirestore.DocumentReference[],
) {
  for (let index = 0; index < refs.length; index += DELETE_BATCH_SIZE) {
    const batch = firestore.batch();
    const chunk = refs.slice(index, index + DELETE_BATCH_SIZE);

    for (const ref of chunk) {
      batch.delete(ref);
    }

    await batch.commit();
  }
}

async function deleteUserData(decodedToken: DecodedIdToken) {
  const uid = decodedToken.uid;
  const [noteRefs, propertyRefs] = await Promise.all([
    getUserOwnedDocumentRefs("notes", uid),
    getUserOwnedDocumentRefs("properties", uid),
  ]);
  const refsToDelete = [...noteRefs, ...propertyRefs];
  const email = decodedToken.email;

  if (typeof email === "string" && email.trim()) {
    refsToDelete.push(
      firestore
        .collection("authAccounts")
        .doc(encodeURIComponent(email.trim().toLowerCase())),
    );
  }

  await deleteDocumentRefs(refsToDelete);
}

function assertRecentSameUserToken(
  sessionToken: DecodedIdToken,
  idToken: DecodedIdToken,
) {
  if (idToken.uid !== sessionToken.uid) {
    throw new Error("Sign in with the current account before deleting it");
  }

  if (typeof idToken.auth_time !== "number") {
    throw new Error("Sign in again before deleting your account");
  }

  const authAgeSeconds = Math.floor(Date.now() / 1000) - idToken.auth_time;

  if (authAgeSeconds > RECENT_AUTH_MAX_AGE_SECONDS) {
    throw new Error("Sign in again before deleting your account");
  }
}

export const deleteAccount = async ({ idToken }: { idToken: string }) => {
  const sessionToken = await verifySessionCookie();

  if (!sessionToken) {
    throw new Error("You must be signed in to delete your account");
  }

  const verifiedIdToken = await auth.verifyIdToken(idToken, true);
  assertRecentSameUserToken(sessionToken, verifiedIdToken);

  await auth.deleteUser(sessionToken.uid);

  let appDataDeleted = true;

  try {
    await deleteUserData(sessionToken);
  } catch (error) {
    appDataDeleted = false;
    console.error("Failed to delete app data after account deletion", {
      uid: sessionToken.uid,
      error,
    });
  }

  await clearSessionCookie();
  return { appDataDeleted };
};
