"use client";

import { firestore } from "@/firebase/client";
import type { User } from "firebase/auth";
import {
  Timestamp,
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  where,
} from "firebase/firestore";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { CreateNoteInput, NoteRecord } from "./types";

type UseNotesState = {
  notes: NoteRecord[];
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
  addNote: (input: CreateNoteInput) => Promise<void>;
  deleteNote: (noteId: string) => Promise<void>;
};

function getFirestoreErrorMessage(error: unknown) {
  if (typeof error === "object" && error !== null && "code" in error) {
    const code = String((error as { code?: unknown }).code ?? "");

    if (code === "permission-denied") {
      return "Unable to access your notes. Check the Firestore rules for the notes collection.";
    }

    if (code === "unavailable") {
      return "Notes are temporarily unavailable. Please try again.";
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return "Unable to sync notes right now.";
}

function getTimestampValue(timestamp: Timestamp | null) {
  return timestamp?.toMillis() ?? 0;
}

export function useNotes(user: User): UseNotesState {
  const uid = user.uid;
  const [notes, setNotes] = useState<NoteRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const notesQuery = query(
      collection(firestore, "notes"),
      where("ownerUid", "==", uid),
    );

    const unsubscribe = onSnapshot(
      notesQuery,
      (snapshot) => {
        const nextNotes = snapshot.docs
          .map((document) => {
            const data = document.data();

            return {
              id: document.id,
              ownerUid: String(data.ownerUid ?? uid),
              content: String(data.content ?? ""),
              createdAt:
                data.createdAt instanceof Timestamp ? data.createdAt : null,
              updatedAt:
                data.updatedAt instanceof Timestamp ? data.updatedAt : null,
            } satisfies NoteRecord;
          })
          .sort((left, right) => {
            const rightTime = Math.max(
              getTimestampValue(right.updatedAt),
              getTimestampValue(right.createdAt),
            );
            const leftTime = Math.max(
              getTimestampValue(left.updatedAt),
              getTimestampValue(left.createdAt),
            );

            return rightTime - leftTime;
          });

        setNotes(nextNotes);
        setIsLoading(false);
      },
      (snapshotError) => {
        setError(getFirestoreErrorMessage(snapshotError));
        setIsLoading(false);
      },
    );

    return () => unsubscribe();
  }, [uid]);

  const addNote = useCallback(async ({ content }: CreateNoteInput) => {
    const trimmedContent = content.trim();

    if (!trimmedContent) {
      const message = "Enter some note content.";
      setError(message);
      throw new Error(message);
    }

    setIsSaving(true);
    setError(null);

    try {
      await addDoc(collection(firestore, "notes"), {
        ownerUid: uid,
        content: trimmedContent,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (writeError) {
      const message = getFirestoreErrorMessage(writeError);
      setError(message);
      throw new Error(message);
    } finally {
      setIsSaving(false);
    }
  }, [uid]);

  const deleteNote = useCallback(async (noteId: string) => {
    if (!noteId.trim()) {
      const message = "Unable to delete this note right now.";
      setError(message);
      throw new Error(message);
    }

    setError(null);

    try {
      await deleteDoc(doc(firestore, "notes", noteId));
    } catch (deleteError) {
      const message = getFirestoreErrorMessage(deleteError);
      setError(message);
      throw new Error(message);
    }
  }, []);

  return useMemo(
    () => ({
      notes,
      isLoading,
      isSaving,
      error,
      addNote,
      deleteNote,
    }),
    [addNote, deleteNote, error, isLoading, isSaving, notes],
  );
}
