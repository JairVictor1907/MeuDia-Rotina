import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Edit3, Save, X } from "lucide-react";
import { storage, Note } from "@/lib/storage";

const noteColors = ["primary", "info", "success", "warning", "destructive"];

export default function NotesManager() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState({ title: "", content: "", color: "primary" });

  useEffect(() => {
    setNotes(storage.getNotes());
  }, []);

  const save = (data: Note[]) => {
    setNotes(data);
    storage.setNotes(data);
  };

  const addNote = () => {
    const note: Note = {
      id: Date.now().toString(),
      title: "Nova nota",
      content: "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      color: "primary",
    };
    save([note, ...notes]);
    setEditing(note.id);
    setForm({ title: note.title, content: note.content, color: note.color });
  };

  const saveNote = () => {
    if (!editing) return;
    save(
      notes.map((n) =>
        n.id === editing
          ? { ...n, title: form.title, content: form.content, color: form.color, updatedAt: new Date().toISOString() }
          : n
      )
    );
    setEditing(null);
  };

  const remove = (id: string) => {
    save(notes.filter((n) => n.id !== id));
    if (editing === id) setEditing(null);
  };

  const startEdit = (note: Note) => {
    setEditing(note.id);
    setForm({ title: note.title, content: note.content, color: note.color });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Notas Rápidas</h2>
        <button onClick={addNote} className="text-primary hover:opacity-80">
          <Plus className="w-5 h-5" />
        </button>
      </div>

      {editing && (
        <div className="glass-card p-4 mb-4 space-y-3">
          <input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Título..."
            className="w-full bg-transparent text-foreground text-lg font-semibold focus:outline-none placeholder:text-muted-foreground"
          />
          <textarea
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            placeholder="Escreva sua nota..."
            rows={6}
            className="w-full bg-input border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none resize-none"
          />
          <div className="flex items-center gap-2">
            {noteColors.map((c) => (
              <button
                key={c}
                onClick={() => setForm({ ...form, color: c })}
                className={`w-6 h-6 rounded-full border-2 transition-all ${
                  form.color === c ? "border-foreground scale-110" : "border-transparent"
                }`}
                style={{ backgroundColor: `hsl(var(--${c}))` }}
              />
            ))}
            <div className="ml-auto flex gap-2">
              <button onClick={() => setEditing(null)} className="text-muted-foreground hover:text-foreground p-1.5">
                <X className="w-4 h-4" />
              </button>
              <button onClick={saveNote} className="bg-primary text-primary-foreground rounded-lg px-3 py-1.5 text-sm font-medium flex items-center gap-1">
                <Save className="w-3.5 h-3.5" /> Salvar
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <AnimatePresence>
          {notes.map((note) => (
            <motion.div
              key={note.id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="glass-card-hover p-4 cursor-pointer group"
              onClick={() => startEdit(note)}
              style={{ borderLeftColor: `hsl(var(--${note.color}))`, borderLeftWidth: "3px" }}
            >
              <div className="flex items-start justify-between mb-2">
                <h3 className="text-sm font-semibold text-foreground">{note.title}</h3>
                <button
                  onClick={(e) => { e.stopPropagation(); remove(note.id); }}
                  className="text-muted-foreground/0 group-hover:text-muted-foreground hover:text-destructive transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-xs text-muted-foreground line-clamp-3">{note.content || "Nota vazia..."}</p>
              <p className="text-[10px] text-muted-foreground/50 mt-2">
                {new Date(note.updatedAt).toLocaleDateString("pt-BR")}
              </p>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {notes.length === 0 && !editing && (
        <p className="text-sm text-muted-foreground text-center py-8">
          Capture suas ideias! 💡
        </p>
      )}
    </div>
  );
}
