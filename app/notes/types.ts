import type { Timestamp } from "firebase/firestore";

export type NoteRecord = {
  id: string;
  ownerUid: string;
  content: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
};

export type CreateNoteInput = {
  content: string;
};
