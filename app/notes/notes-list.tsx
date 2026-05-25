import { Card, CardContent } from "@/components/ui/card";
import { NoteCard, type NoteCardRecord } from "./note-card";

type NotesListProps = {
  notes: NoteCardRecord[];
  onDelete: (noteId: string) => Promise<void>;
};

export function NotesList({ notes, onDelete }: NotesListProps) {
  if (!notes.length) {
    return (
      <Card className="border-dashed border-slate-300 bg-white/70">
        <CardContent className="py-12 text-center text-sm text-slate-500">
          Your note board is empty. Add the first note above.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {notes.map((note) => {
        return <NoteCard key={note.id} note={note} onDelete={onDelete} />;
      })}
    </div>
  );
}
