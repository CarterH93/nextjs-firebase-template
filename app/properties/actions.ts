"use server";

import { firestore } from "@/firebase/server";
import { verifySessionCookie } from "@/firebase/session";
import { revalidatePath } from "next/cache";
import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";
import type { DeletePropertyState, PropertyFormState } from "./types";

const propertySchema = z.object({
  name: z.string().trim().min(1, "Property name is required").max(120),
});

const initialFieldErrors: PropertyFormState["fieldErrors"] = {};

function getFieldErrors(error: z.ZodError) {
  const fieldErrors: PropertyFormState["fieldErrors"] = {};

  for (const issue of error.issues) {
    const fieldName = issue.path[0];

    if (typeof fieldName === "string" && !(fieldName in fieldErrors)) {
      fieldErrors[fieldName as keyof PropertyFormState["fieldErrors"]] =
        issue.message;
    }
  }

  return fieldErrors;
}

export async function createProperty(
  _previousState: PropertyFormState,
  formData: FormData,
): Promise<PropertyFormState> {
  const decodedToken = await verifySessionCookie();

  if (!decodedToken) {
    return {
      status: "error",
      message: "You must be signed in to add a property",
      fieldErrors: initialFieldErrors,
    };
  }

  const payload = Object.fromEntries(formData.entries());
  const parsed = propertySchema.safeParse(payload);

  if (!parsed.success) {
    return {
      status: "error",
      message: "Please correct the highlighted fields",
      fieldErrors: getFieldErrors(parsed.error),
    };
  }

  await firestore.collection("properties").add({
    ...parsed.data,
    ownerUid: decodedToken.uid,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });

  revalidatePath("/properties");

  return {
    status: "success",
    message: "Property added successfully",
    fieldErrors: initialFieldErrors,
  };
}

export async function deleteProperty(
  _previousState: DeletePropertyState,
  formData: FormData,
): Promise<DeletePropertyState> {
  const decodedToken = await verifySessionCookie();

  if (!decodedToken) {
    return {
      status: "error",
      message: "You must be signed in to delete a property",
    };
  }

  const propertyId = formData.get("propertyId");

  if (typeof propertyId !== "string" || !propertyId.trim()) {
    return {
      status: "error",
      message: "Property could not be deleted",
    };
  }

  const propertyRef = firestore.collection("properties").doc(propertyId);
  const propertySnapshot = await propertyRef.get();

  if (!propertySnapshot.exists) {
    return {
      status: "error",
      message: "Property could not be found",
    };
  }

  const ownerUid = propertySnapshot.data()?.ownerUid;

  if (ownerUid !== decodedToken.uid) {
    return {
      status: "error",
      message: "You can only delete your own properties",
    };
  }

  await propertyRef.delete();
  revalidatePath("/properties");

  return {
    status: "success",
    message: "Property deleted successfully",
  };
}
