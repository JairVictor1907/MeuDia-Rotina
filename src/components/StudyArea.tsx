import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, ChevronRight, Plus, Save, FileText, RotateCcw } from "lucide-react";
import { storage, StudySubject, StudyTopic, StudyNote } from "@/lib/storage";
import PomodoroTimer from "./PomodoroTimer";

const statusLabels: Record<StudyTopic["status"], { label: string; color: string }> = {
  not_started: { label: "Não iniciado", color: "text-muted-foreground" },
  in_progress: { label: "Estudando", color: "text-info" },
  review: { label: "Revisão", color: "text-primary" },
  mastered: { label: "Dominado", color: "text-success" },
};

const statusOrder: StudyTopic["status"][] = ["not_started", "in_progress", "review", "mastered"];

export default function StudyArea() {
  const [subjects, setSubjects] = useState<StudySubject[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [studyNotes, setStudyNotes] = useState<StudyNote[]>([]);
  const [view, setView] = useState<"subjects" | "pomodoro" | "revision">("subjects");
  const [noteForm, setNoteForm] = useState({ title: "", content: "" });
  const [showNoteForm, setShowNoteForm] = useState(false);

  useEffect(() => {
    setSubjects(storage.getStudySubjects());
    setStudyNotes(storage.getStudyNotes());
  }, []);

  const saveSubjects = (data: StudySubject[]) => {
    setSubjects(data);
    storage.setStudySubjects(data);
  };

  const saveNotes = (data: StudyNote[]) => {
    setStudyNotes(data);
    storage.setStudyNotes(data);
  };

  const cycleTopic = (subjectId: string, topicId: string) => {
    saveSubjects(
      subjects.map((s) =>
        s.id === subjectId
          ? {
              ...s,
              topics: s.topics.map((t) => {
                if (t.id !== topicId) return t;
                const idx = statusOrder.indexOf(t.status);
                const next = statusOrder[(idx + 1) % statusOrder.length];
                return {
                  ...t,
                  status: next,
                  lastReview: next === "review" || next === "mastered" ? new Date().toISOString() : t.lastReview,
                };
              }),
            }
          : s
      )
    );
  };

  const addStudyNote = () => {
    if (!noteForm.title.trim() || !selectedSubject) return;
    const note: StudyNote = {
      id: Date.now().toString(),
      subjectId: selectedSubject,
      topicId: selectedTopic || undefined,
      title: noteForm.title.trim(),
      content: noteForm.content,
      createdAt: new Date().toISOString(),
    };
    saveNotes([note, ...studyNotes]);
    setNoteForm({ title: "", content: "" });
    setShowNoteForm(false);
  };

  const addTopic = (subjectId: string) => {
    const name = prompt("Nome do tópico:");
    if (!name?.trim()) return;
    saveSubjects(
      subjects.map((s) =>
        s.id === subjectId
          ? {
              ...s,
              topics: [...s.topics, { id: Date.now().toString(), name: name.trim(), status: "not_started", notes: "" }],
            }
          : s
      )
    );
  };

  const currentSubject = subjects.find((s) => s.id === selectedSubject);
  const topicsForReview = subjects.flatMap((s) =>
    s.topics
      .filter((t) => t.status === "review" && t.lastReview)
      .map((t) => ({ ...t, subjectName: s.name, subjectIcon: s.icon, subjectId: s.id }))
  );

  const subjectNotes = studyNotes.filter((n) => n.subjectId === selectedSubject);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <h2 className="text-lg font-semibold">Área de Estudos</h2>
      </div>

      {/* Tab navigation */}
      <div className="flex gap-2 mb-4">
        {[
          { id: "subjects" as const, label: "Matérias", icon: BookOpen },
          { id: "pomodoro" as const, label: "Pomodoro", icon: () => <span className="text-sm">🍅</span> },
          { id: "revision" as const, label: "Revisões", icon: RotateCcw },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setView(tab.id)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              view === tab.id ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-secondary"
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Pomodoro */}
      {view === "pomodoro" && (
        <div>
          <div className="mb-4">
            <label className="text-xs text-muted-foreground mb-1 block">Estudando:</label>
            <select
              value={selectedSubject || ""}
              onChange={(e) => setSelectedSubject(e.target.value || null)}
              className="bg-input border border-border rounded-lg px-3 py-2 text-sm text-foreground w-full focus:outline-none"
            >
              <option value="">Estudo geral</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>{s.icon} {s.name}</option>
              ))}
            </select>
          </div>
          <PomodoroTimer subject={currentSubject?.name} />
        </div>
      )}

      {/* Revision control */}
      {view === "revision" && (
        <div>
          <h3 className="text-sm font-medium text-muted-foreground mb-3">Tópicos para revisar</h3>
          {topicsForReview.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              Nenhum tópico marcado para revisão. Marque tópicos como "Revisão" nas matérias! 📝
            </p>
          ) : (
            <div className="space-y-2">
              {topicsForReview.map((t) => (
                <div key={t.id} className="glass-card p-3 flex items-center gap-3">
                  <span className="text-lg">{t.subjectIcon}</span>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.subjectName}</p>
                  </div>
                  {t.lastReview && (
                    <span className="text-[10px] text-muted-foreground">
                      Última: {new Date(t.lastReview).toLocaleDateString("pt-BR")}
                    </span>
                  )}
                  <button
                    onClick={() => cycleTopic(t.subjectId, t.id)}
                    className="text-xs bg-primary/15 text-primary px-2 py-1 rounded-md hover:bg-primary/25"
                  >
                    Revisei ✓
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Subjects */}
      {view === "subjects" && !selectedSubject && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {subjects.map((subject) => {
            const total = subject.topics.length;
            const mastered = subject.topics.filter((t) => t.status === "mastered").length;
            const progress = total > 0 ? Math.round((mastered / total) * 100) : 0;
            return (
              <motion.button
                key={subject.id}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedSubject(subject.id)}
                className="glass-card-hover p-4 text-left flex items-center gap-4"
              >
                <span className="text-3xl">{subject.icon}</span>
                <div className="flex-1">
                  <h3 className="text-sm font-semibold">{subject.name}</h3>
                  <p className="text-xs text-muted-foreground">{total} tópicos</p>
                  <div className="mt-2 h-1.5 rounded-full bg-muted overflow-hidden">
                    <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${progress}%` }} />
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </motion.button>
            );
          })}
        </div>
      )}

      {/* Subject detail */}
      {view === "subjects" && selectedSubject && currentSubject && (
        <div>
          <button onClick={() => { setSelectedSubject(null); setSelectedTopic(null); }} className="text-sm text-muted-foreground hover:text-foreground mb-4 flex items-center gap-1">
            ← Voltar
          </button>
          <div className="flex items-center gap-3 mb-4">
            <span className="text-2xl">{currentSubject.icon}</span>
            <h3 className="text-lg font-semibold">{currentSubject.name}</h3>
          </div>

          {/* Topics */}
          <div className="space-y-2 mb-6">
            {currentSubject.topics.map((topic) => {
              const st = statusLabels[topic.status];
              return (
                <div key={topic.id} className="glass-card p-3 flex items-center gap-3">
                  <button
                    onClick={() => cycleTopic(currentSubject.id, topic.id)}
                    className={`text-xs px-2 py-1 rounded-md font-medium ${st.color} bg-secondary hover:opacity-80 transition-opacity`}
                  >
                    {st.label}
                  </button>
                  <span className="flex-1 text-sm">{topic.name}</span>
                  <button
                    onClick={() => { setSelectedTopic(topic.id); setShowNoteForm(true); }}
                    className="text-muted-foreground hover:text-primary"
                  >
                    <FileText className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
            <button
              onClick={() => addTopic(currentSubject.id)}
              className="w-full border border-dashed border-border rounded-lg p-2.5 text-sm text-muted-foreground hover:text-foreground hover:border-primary/30 transition-colors flex items-center justify-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Novo tópico
            </button>
          </div>

          {/* Note form */}
          {showNoteForm && (
            <div className="glass-card p-4 mb-4 space-y-3">
              <h4 className="text-sm font-medium">Nova anotação</h4>
              <input
                value={noteForm.title}
                onChange={(e) => setNoteForm({ ...noteForm, title: e.target.value })}
                placeholder="Título..."
                className="w-full bg-input border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              <textarea
                value={noteForm.content}
                onChange={(e) => setNoteForm({ ...noteForm, content: e.target.value })}
                placeholder="Conteúdo da anotação..."
                rows={4}
                className="w-full bg-input border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none resize-none"
              />
              <div className="flex gap-2 justify-end">
                <button onClick={() => setShowNoteForm(false)} className="text-muted-foreground text-sm px-3 py-1.5">Cancelar</button>
                <button onClick={addStudyNote} className="bg-primary text-primary-foreground text-sm px-3 py-1.5 rounded-lg font-medium flex items-center gap-1">
                  <Save className="w-3.5 h-3.5" /> Salvar
                </button>
              </div>
            </div>
          )}

          {/* Subject notes */}
          {subjectNotes.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-muted-foreground mb-2">Anotações</h4>
              <div className="space-y-2">
                {subjectNotes.map((note) => (
                  <div key={note.id} className="glass-card p-3">
                    <h5 className="text-sm font-medium">{note.title}</h5>
                    <p className="text-xs text-muted-foreground mt-1 whitespace-pre-wrap">{note.content}</p>
                    <p className="text-[10px] text-muted-foreground/50 mt-2">
                      {new Date(note.createdAt).toLocaleDateString("pt-BR")}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
