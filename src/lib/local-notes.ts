export type LocalNote = {
  id: string;
  title: string;
  content: string;
  source_input: string | null;
  created_at: string;
};

const KEY = "notes-maker:guest-notes";

export function listLocalNotes(): LocalNote[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as LocalNote[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalNote(note: {
  title: string;
  content: string;
  sourceInput?: string;
}): LocalNote {
  const entry: LocalNote = {
    id: crypto.randomUUID(),
    title: note.title?.trim() || "Untitled Note",
    content: note.content,
    source_input: note.sourceInput ?? null,
    created_at: new Date().toISOString(),
  };
  const all = [entry, ...listLocalNotes()].slice(0, 100);
  window.localStorage.setItem(KEY, JSON.stringify(all));
  return entry;
}

export function deleteLocalNote(id: string) {
  window.localStorage.setItem(
    KEY,
    JSON.stringify(listLocalNotes().filter((n) => n.id !== id)),
  );
}

export function clearLocalNotes() {
  window.localStorage.removeItem(KEY);
}

export function isGuestMode() {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem("notes-maker:guest") === "1";
}

export function setGuestMode(on: boolean) {
  if (on) window.localStorage.setItem("notes-maker:guest", "1");
  else window.localStorage.removeItem("notes-maker:guest");
}
