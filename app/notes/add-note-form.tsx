"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useRef, useState, type FormEvent } from "react";
import type { CreateNoteInput } from "./types";

type AddNoteFormProps = {
  isSaving: boolean;
  error: string | null;
  addNote: (input: CreateNoteInput) => Promise<void>;
};

export function AddNoteForm({ isSaving, error, addNote }: AddNoteFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [content, setContent] = useState("");
  const [formError, setFormError] = useState("");

  const visibleError = formError || error || "";

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");

    try {
      await addNote({ content });
      setContent("");
      formRef.current?.reset();
    } catch (submitError) {
      const message =
        submitError instanceof Error
          ? submitError.message
          : "Unable to save your note right now.";

      setFormError(message);
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-500">
        Notes are saved to your account and appear in the realtime list as soon
        as Firestore updates.
      </p>

      <form ref={formRef} className="space-y-4" onSubmit={handleSubmit}>
        <div className="space-y-2">
          <Label htmlFor="note-content">Note</Label>
          <textarea
            id="note-content"
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder="Capture the details you want to remember."
            rows={7}
            className="flex min-h-36 w-full rounded-lg border border-input bg-transparent px-3 py-2 text-base outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 md:text-sm"
          />
        </div>

        <div className="flex flex-col gap-3">
          {visibleError ? (
            <p
              className={
                formError || error
                  ? "text-sm text-red-600"
                  : "text-sm text-emerald-700"
              }
              aria-live="polite"
            >
              {visibleError}
            </p>
          ) : null}

          <Button type="submit" disabled={isSaving} className="w-fit">
            {isSaving ? "Saving Note..." : "Add Note"}
          </Button>
        </div>
      </form>
    </div>
  );
}
