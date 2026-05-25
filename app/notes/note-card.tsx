"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import type { NoteRecord } from "./types";

export type NoteCardRecord = NoteRecord;

type NoteCardProps = {
  note: NoteCardRecord;
  onDelete: (noteId: string) => Promise<void>;
};

function formatNoteDate(noteDate: Date | null) {
  if (!noteDate) {
    return "Just now";
  }

  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(noteDate);
}

export function NoteCard({ note, onDelete }: NoteCardProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  const updatedDate =
    note.updatedAt?.toDate() ?? note.createdAt?.toDate() ?? null;

  const handleDelete = async () => {
    setError("");
    setIsDeleting(true);

    try {
      await onDelete(note.id);
    } catch (deleteError) {
      const message =
        deleteError instanceof Error
          ? deleteError.message
          : "Unable to delete this note right now.";

      setError(message);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Card className="border-slate-200 bg-white shadow-[0_18px_55px_-35px_rgba(15,23,42,0.35)]">
      <div className="border-b border-slate-100 px-4 py-4 text-xs uppercase tracking-[0.28em] text-slate-500">
        Updated {formatNoteDate(updatedDate)}
      </div>
      <CardContent className="space-y-4 text-sm leading-7 text-slate-700">
        <p className="whitespace-pre-wrap">{note.content}</p>

        {error ? (
          <p className="text-sm text-rose-600" aria-live="polite">
            {error}
          </p>
        ) : null}

        <Button
          type="button"
          variant="destructive"
          onClick={handleDelete}
          disabled={isDeleting}
          className="w-full"
        >
          <Trash2 className="size-4" />
          {isDeleting ? "Deleting..." : "Delete note"}
        </Button>
      </CardContent>
    </Card>
  );
}
