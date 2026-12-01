import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { BookOpen, Trash2, ArrowLeft, ShieldCheck } from "lucide-react";
import { listLocalNotes, deleteLocalNote, type LocalNote } from "@/lib/local-notes";
import { NoteSheet } from "@/components/notes/NoteSheet";

export const Route = createFileRoute("/notes")({
  component: NotesPage,
  head: () => ({
    meta: [
      { title: "Saved Notes — Notes Maker" },
      { name: "description", content: "Browse, reopen, print, and manage your locally saved exam-ready study notes on Notes Maker." },
      { property: "og:title", content: "Saved Notes — Notes Maker" },
      { property: "og:url", content: "https://notes-maker.whosh289.workers.dev/notes" },
    ],
    links: [
      { rel: "canonical", href: "https://notes-maker.whosh289.workers.dev/notes" },
    ],
  }),
});

function NotesPage() {
  const [notes, setNotes] = useState<LocalNote[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [open, setOpen] = useState<LocalNote | null>(null);

  const loadNotes = () => {
    const data = listLocalNotes();
    setNotes(data);
    setIsLoaded(true);
  };

  useEffect(() => {
    loadNotes();
  }, []);

  const remove = (id: string) => {
    deleteLocalNote(id);
    setNotes((prev) => prev.filter((n) => n.id !== id));
    if (open?.id === id) setOpen(null);
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <header className="bg-card border-b-2 border-foreground sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-9 h-9 bg-primary flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-bold tracking-tight text-foreground">Saved Notes</span>
          </Link>
          <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.2em] font-bold">
            <span className="flex items-center gap-1.5 text-nm-green font-mono">
              <ShieldCheck className="w-4 h-4" /> 100% Local & Private
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 pt-10 space-y-8">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Saved Notes — Notes Maker</h1>
        {open ? (
          <div className="space-y-6">
            <button
              onClick={() => setOpen(null)}
              className="text-xs uppercase tracking-[0.2em] font-bold flex items-center gap-2 text-muted-foreground hover:text-foreground print:hidden"
            >
              <ArrowLeft className="w-4 h-4" /> Back to library
            </button>
            <NoteSheet content={open.content} />
          </div>
        ) : (
          <>
            {!isLoaded ? null : notes.length === 0 ? (
              <div className="border-2 border-dashed border-border p-10 text-center space-y-3">
                <p className="text-xs uppercase tracking-[0.2em] font-bold text-muted-foreground">
                  No saved notes on this device yet
                </p>
                <Link
                  to="/"
                  className="inline-block border-2 border-foreground px-4 py-3 text-xs uppercase tracking-[0.2em] font-bold hover:bg-accent"
                >
                  Generate your first note sheet
                </Link>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {notes.map((n) => (
                  <div key={n.id} className="border-2 border-foreground bg-card p-5 shadow-pinterest space-y-3">
                    <h2 className="font-bold text-foreground leading-snug">{n.title}</h2>
                    <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-muted-foreground font-mono">
                      {new Date(n.created_at).toLocaleString()}
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setOpen(n)}
                        className="flex-1 border-2 border-foreground py-2 text-xs uppercase tracking-[0.2em] font-bold hover:bg-accent"
                      >
                        Open
                      </button>
                      <button
                        onClick={() => remove(n.id)}
                        aria-label={`Delete ${n.title}`}
                        className="p-2 border-2 border-destructive text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
