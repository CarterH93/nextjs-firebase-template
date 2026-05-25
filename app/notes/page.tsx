"use client";

import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/context/auth";
import type { User } from "firebase/auth";
import { NotebookPen, Sparkles, SquarePen } from "lucide-react";
import { useMemo } from "react";
import { AddNoteForm } from "./add-note-form";
import { NotesList } from "./notes-list";
import { useNotes } from "./use-notes";

export default function NotesPage() {
  const { currentUser, isAuthReady } = useAuth();

  if (!isAuthReady || !currentUser) {
    return (
      <main className="min-h-[calc(100vh-6rem)] bg-[radial-gradient(circle_at_top_left,rgba(14,165,233,0.18),transparent_34%),radial-gradient(circle_at_top_right,rgba(217,119,6,0.16),transparent_28%),linear-gradient(180deg,#f8fafc_0%,#e0f2fe_100%)] px-5 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto flex min-h-[calc(100vh-10rem)] max-w-4xl items-center justify-center">
          <Card className="w-full border-dashed border-sky-200 bg-white/80 shadow-sm backdrop-blur">
            <CardContent className="space-y-3 py-14 text-center">
              <div className="text-sm font-semibold uppercase tracking-[0.3em] text-sky-700">
                Loading notes
              </div>
              <p className="text-lg text-slate-700">
                Waiting for a signed-in session before subscribing to
                Firestore.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    );
  }

  return <NotesPageContent user={currentUser} />;
}

function NotesPageContent({ user }: { user: User }) {
  const { notes, isLoading, isSaving, error, addNote, deleteNote } =
    useNotes(user);

  const noteCountLabel = useMemo(() => {
    if (!notes.length) {
      return "No notes yet";
    }

    return `${notes.length} note${notes.length === 1 ? "" : "s"}`;
  }, [notes.length]);

  return (
    <main className="min-h-[calc(100vh-6rem)] bg-[radial-gradient(circle_at_top_left,rgba(14,165,233,0.18),transparent_34%),radial-gradient(circle_at_top_right,rgba(217,119,6,0.16),transparent_28%),linear-gradient(180deg,#f8fafc_0%,#e0f2fe_100%)] px-5 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-8">
        <section className="overflow-hidden rounded-[2rem] border border-sky-200/70 bg-white/80 shadow-[0_30px_80px_-35px_rgba(2,132,199,0.35)] backdrop-blur">
          <div className="grid gap-8 p-6 lg:grid-cols-[1.1fr_0.9fr] lg:p-10">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-4 py-2 text-sm font-medium text-sky-800">
                <Sparkles className="size-4" />
                Realtime notes for your account
              </div>
              <div className="space-y-4">
                <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
                  Capture ideas and sync them instantly across your session.
                </h1>
                <p className="max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
                  Every note is stored in Firestore under your signed-in user
                  id, and the list updates live as soon as new data arrives.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <Card size="sm" className="border-sky-100 bg-sky-50/70">
                  <CardContent className="space-y-1 py-4">
                    <div className="text-xs font-semibold uppercase tracking-[0.28em] text-sky-700">
                      Status
                    </div>
                    <div className="text-lg font-semibold text-slate-950">
                      Signed in
                    </div>
                  </CardContent>
                </Card>
                <Card size="sm" className="border-amber-100 bg-amber-50/70">
                  <CardContent className="space-y-1 py-4">
                    <div className="text-xs font-semibold uppercase tracking-[0.28em] text-amber-700">
                      Notes
                    </div>
                    <div className="text-lg font-semibold text-slate-950">
                      {noteCountLabel}
                    </div>
                  </CardContent>
                </Card>
                <Card size="sm" className="border-slate-200 bg-white/80">
                  <CardContent className="space-y-1 py-4">
                    <div className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-500">
                      Sync
                    </div>
                    <div className="text-lg font-semibold text-slate-950">
                      Real time
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            <Card className="border-slate-200 bg-white shadow-sm">
              <div className="space-y-1 border-b border-slate-100 px-4 py-4">
                <div className="flex items-center gap-2 text-2xl font-semibold text-slate-950">
                  <SquarePen className="size-5 text-sky-700" />
                  New note
                </div>
                <p className="text-sm text-slate-600">
                  Save a note and watch it appear in the list instantly.
                </p>
              </div>
              <CardContent>
                <AddNoteForm
                  addNote={addNote}
                  error={error}
                  isSaving={isSaving}
                />
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
                Your notes
              </h2>
              <p className="text-sm text-slate-600">
                Only notes with your uid are queried and rendered here.
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm text-slate-600 shadow-sm">
              <NotebookPen className="size-4 text-sky-700" />
              {isLoading ? "Syncing..." : noteCountLabel}
            </div>
          </div>

          {isLoading ? (
            <Card className="border-dashed border-slate-300 bg-white/70">
              <CardContent className="py-10 text-center text-sm text-slate-500">
                Loading your notes...
              </CardContent>
            </Card>
          ) : notes.length ? (
            <NotesList notes={notes} onDelete={deleteNote} />
          ) : (
            <Card className="border-dashed border-slate-300 bg-white/70">
              <CardContent className="py-12 text-center text-sm text-slate-500">
                Your note board is empty. Add the first note above.
              </CardContent>
            </Card>
          )}
        </section>
      </div>
    </main>
  );
}
