import { useState, useEffect } from "react";
import { Plus, Users, Edit3, Trash2, ChevronRight } from "lucide-react";
import { storage, BibleStudent } from "@/lib/storage";

export default function BibleStudentsManager() {
  const [students, setStudents] = useState<BibleStudent[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    publication: "",
    currentLesson: "",
    notes: "",
  });

  useEffect(() => {
    setStudents(storage.getBibleStudents());
  }, []);

  const save = (data: BibleStudent[]) => {
    setStudents(data);
    storage.setBibleStudents(data);
  };

  const addOrUpdateStudent = () => {
    if (!form.name.trim()) return;
    if (editingId) {
      save(
        students.map((s) =>
          s.id === editingId
            ? { ...s, name: form.name.trim(), publication: form.publication, currentLesson: form.currentLesson, notes: form.notes }
            : s
        )
      );
      setEditingId(null);
    } else {
      const student: BibleStudent = {
        id: Date.now().toString(),
        name: form.name.trim(),
        publication: form.publication,
        currentLesson: form.currentLesson,
        lastStudyDate: new Date().toISOString().split("T")[0],
        notes: form.notes,
        active: true,
      };
      save([student, ...students]);
    }
    setForm({ name: "", publication: "", currentLesson: "", notes: "" });
    setShowForm(false);
  };

  const markStudied = (id: string) => {
    save(
      students.map((s) =>
        s.id === id ? { ...s, lastStudyDate: new Date().toISOString().split("T")[0] } : s
      )
    );
  };

  const deleteStudent = (id: string) => {
    if (!confirm("Remover este estudante?")) return;
    save(students.filter((s) => s.id !== id));
    if (selectedStudent === id) setSelectedStudent(null);
  };

  const startEdit = (student: BibleStudent) => {
    setForm({
      name: student.name,
      publication: student.publication,
      currentLesson: student.currentLesson,
      notes: student.notes,
    });
    setEditingId(student.id);
    setShowForm(true);
  };

  const activeStudents = students.filter((s) => s.active);
  const selected = students.find((s) => s.id === selectedStudent);

  if (selectedStudent && selected) {
    return (
      <div className="space-y-4">
        <button
          onClick={() => setSelectedStudent(null)}
          className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1"
        >
          ← Voltar
        </button>
        <div className="glass-card p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              {selected.name}
            </h3>
            <div className="flex gap-2">
              <button onClick={() => startEdit(selected)} className="text-muted-foreground hover:text-foreground">
                <Edit3 className="w-4 h-4" />
              </button>
              <button onClick={() => deleteStudent(selected.id)} className="text-muted-foreground hover:text-destructive">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="space-y-2 text-sm">
            <p><span className="text-muted-foreground">Publicação:</span> {selected.publication || "—"}</p>
            <p><span className="text-muted-foreground">Lição atual:</span> {selected.currentLesson || "—"}</p>
            <p>
              <span className="text-muted-foreground">Último estudo:</span>{" "}
              {new Date(selected.lastStudyDate + "T12:00:00").toLocaleDateString("pt-BR")}
            </p>
            {selected.notes && (
              <div className="mt-3">
                <p className="text-muted-foreground text-xs mb-1">Anotações:</p>
                <p className="text-sm whitespace-pre-wrap bg-secondary/50 rounded-lg p-3">{selected.notes}</p>
              </div>
            )}
          </div>
          <button
            onClick={() => markStudied(selected.id)}
            className="mt-4 w-full bg-primary text-primary-foreground rounded-lg py-2.5 text-sm font-medium"
          >
            ✓ Marcar estudo realizado hoje
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <Users className="w-4 h-4 text-primary" /> Meus Estudantes ({activeStudents.length})
        </h3>
      </div>

      {activeStudents.length === 0 && !showForm && (
        <p className="text-sm text-muted-foreground text-center py-6">
          Adicione seus estudantes da Bíblia para acompanhar o progresso deles 📖
        </p>
      )}

      {activeStudents.map((student) => (
        <button
          key={student.id}
          onClick={() => setSelectedStudent(student.id)}
          className="w-full glass-card-hover p-3 flex items-center gap-3 text-left"
        >
          <div className="w-9 h-9 rounded-full bg-primary/15 flex items-center justify-center text-sm font-bold text-primary">
            {student.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{student.name}</p>
            <p className="text-[10px] text-muted-foreground">
              {student.publication || "Sem publicação"} • Último: {new Date(student.lastStudyDate + "T12:00:00").toLocaleDateString("pt-BR")}
            </p>
          </div>
          <ChevronRight className="w-4 h-4 text-muted-foreground" />
        </button>
      ))}

      <button
        onClick={() => { setShowForm(!showForm); setEditingId(null); setForm({ name: "", publication: "", currentLesson: "", notes: "" }); }}
        className="w-full border border-dashed border-border rounded-lg p-3 text-sm text-muted-foreground hover:text-foreground hover:border-primary/30 transition-colors flex items-center justify-center gap-1"
      >
        <Plus className="w-4 h-4" /> Novo estudante
      </button>

      {showForm && (
        <div className="glass-card p-4 space-y-3">
          <h4 className="text-sm font-medium">{editingId ? "Editar estudante" : "Novo estudante"}</h4>
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Nome do estudante"
            className="w-full bg-input border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <input
            value={form.publication}
            onChange={(e) => setForm({ ...form, publication: e.target.value })}
            placeholder="Publicação (ex: Aprecie a Vida Para Sempre)"
            className="w-full bg-input border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <input
            value={form.currentLesson}
            onChange={(e) => setForm({ ...form, currentLesson: e.target.value })}
            placeholder="Lição atual (ex: Lição 12)"
            className="w-full bg-input border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <textarea
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Observações sobre o estudante..."
            rows={3}
            className="w-full bg-input border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none resize-none"
          />
          <div className="flex gap-2">
            <button onClick={() => { setShowForm(false); setEditingId(null); }} className="text-sm text-muted-foreground px-3 py-1.5">
              Cancelar
            </button>
            <button onClick={addOrUpdateStudent} className="flex-1 bg-primary text-primary-foreground rounded-lg py-2.5 text-sm font-medium">
              {editingId ? "Atualizar" : "Adicionar"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
