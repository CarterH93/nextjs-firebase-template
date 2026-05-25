import { firestore } from "@/firebase/server";
import { verifySessionCookie } from "@/firebase/session";

export type PropertyRecord = {
  id: string;
  name?: string;
};

function toPropertyRecord(
  document: FirebaseFirestore.QueryDocumentSnapshot<FirebaseFirestore.DocumentData>,
): PropertyRecord {
  const data = document.data();

  return {
    id: document.id,
    name: typeof data.name === "string" ? data.name : undefined,
  };
}

async function getPropertiesByOwner(uid: string) {
  const snapshot = await firestore
    .collection("properties")
    .where("ownerUid", "==", uid)
    .get();

  return snapshot.docs.map(toPropertyRecord);
}

export async function getProperties() {
  const decodedToken = await verifySessionCookie();

  if (!decodedToken) {
    return [];
  }

  const properties = await getPropertiesByOwner(decodedToken.uid);

  return properties.sort((left, right) => {
    const leftName = left.name?.toLocaleLowerCase() ?? "";
    const rightName = right.name?.toLocaleLowerCase() ?? "";

    return leftName.localeCompare(rightName) || left.id.localeCompare(right.id);
  });
}
