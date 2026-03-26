import { useState, useEffect } from "react";
import { BookOpen, Check, Plus } from "lucide-react";
import { storage, BibleReadingEntry, WeeklyStudy } from "@/lib/storage";

export default function BibleReadingTracker() {
  const [readings, setReadings] = useState<BibleReadingEntry[]>([]);
  const [weeklyStudies, setWeeklyStudies] = useState<WeeklyStudy[]>([]);
  const [showReadingForm, setShowReadingForm] = useState(false);
  const [showStudyForm, setShowStudyForm] = useState(false);
  const [readingForm, setReadingForm] = useState({ chapters: "" });
  const [studyForm, setStudyForm] = useState({ type: "personal" as "personal" | "family", topic: "", notes: "" });

  useEffect(() => {
    setReadings(storage.getBibleReadings());
    setWeeklyStudies(storage.getWeeklyStudies());
  }, []);

  const saveReadings = (data: BibleReadingEntry[]) => {
    setReadings(data);
    storage.setBibleReadings(data);
  };

  const saveStudies = (data: WeeklyStudy[]) => {
    setWeeklyStudies(data);
    storage.setWeeklyStudies(data);
  };

  const today = new Date().toISOString().split("T")[0];
  const todayRead = readings.find((r) => r.date === today);

  // Streak calculation
  const streak = (() => {
    let count = 0;
    const d = new Date();
    // If today isn't done, start from yesterday
    if (!todayRead?.completed) d.setDate(d.getDate() - 1);
    else count = 1;
    while (true) {
      const dateStr = d.toISOString().split("T")[0];
      const entry = readings.find((r) => r.date === dateStr && r.completed);
      if (!entry) break;
      count++;
      d.setDate(d.getDate() - 1);
    }
    return count;
  })();

  const addReading = () => {
    if (!readingForm.chapters.trim()) return;
    const existing = readings.find((r) => r.date === today);
    if (existing) {
      saveReadings(
        readings.map((r) =>
          r.id === existing.id ? { ...r, chapters: readingForm.chapters, completed: true } : r
        )
      );
    } else {
      saveReadings([
        { id: Date.now().toString(), date: today, chapters: readingForm.chapters.trim(), completed: true },
        ...readings,
      ]);
    }
    setReadingForm({ chapters: "" });
    setShowReadingForm(false);
  };

  const addWeeklyStudy = () => {
    if (!studyForm.topic.trim()) return;
    const study: WeeklyStudy = {
      id: Date.now().toString(),
      type: studyForm.type,
      date: today,
      topic: studyForm.topic.trim(),
      notes: studyForm.notes,
      completed: true,
    };
    saveStudies([study, ...weeklyStudies]);
    setStudyForm({ type: "personal", topic: "", notes: "" });
    setShowStudyForm(false);
  };

  // This week's studies
  const startOfWeek = new Date();
  startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
  const weekStart = startOfWeek.toISOString().split("T")[0];
  const thisWeekPersonal = weeklyStudies.find((s) => s.type === "personal" && s.date >= weekStart);
  const thisWeekFamily = weeklyStudies.find((s) => s.type === "family" && s.date >= weekStart);

  const recentReadings = readings.filter((r) => r.completed).slice(0, 7);

  return (
    <div className="space-y-4">
      {/* Daily Bible reading */}
      <div className="glass-card p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-primary" /> Leitura Bíblica Diária
          </h3>
          <div className="flex items-center gap-1.5">
            <span className="text-lg">🔥</span>
            <span className="text-sm font-bold font-mono">{streak}</span>
            <span className="text-[10px] text-muted-foreground">dias</span>
          </div>
        </div>

        {todayRead?.completed ? (
          <div className="flex items-center gap-2 text-sm text-success bg-success/10 rounded-lg p-3">
            <Check className="w-4 h-4" />
            <span>Leitura de hoje concluída: <strong>{todayRead.chapters}</strong></span>
          </div>
        ) : (
          <>
            {!showReadingForm ? (
              <button
                onClick={() => setShowReadingForm(true)}
                className="w-full border border-dashed border-border rounded-lg p-3 text-sm text-muted-foreground hover:text-foreground hover:border-primary/30 transition-colors"
              >
                📖 Registrar leitura de hoje
              </button>
            ) : (
              <div className="space-y-2">
                <input
                  value={readingForm.chapters}
                  onChange={(e) => setReadingForm({ chapters: e.target.value })}
                  placeholder="Ex: Mateus 5-7, Salmos 23"
                  className="w-full bg-input border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
                <div className="flex gap-2">
                  <button onClick={() => setShowReadingForm(false)} className="text-sm text-muted-foreground px-3 py-1.5">
                    Cancelar
                  </button>
                  <button onClick={addReading} className="bg-primary text-primary-foreground text-sm px-4 py-1.5 rounded-lg font-medium">
                    Concluir ✓
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Weekly studies status */}
      <div className="grid grid-cols-2 gap-3">
        <div className={`glass-card p-3 text-center ${thisWeekPersonal ? "ring-1 ring-success/30" : ""}`}>
          <span className="text-lg">📝</span>
          <p className="text-xs font-medium mt-1">Estudo Pessoal</p>
          <p className={`text-[10px] mt-0.5 ${thisWeekPersonal ? "text-success" : "text-muted-foreground"}`}>
            {thisWeekPersonal ? "✓ Feito esta semana" : "Pendente"}
          </p>
        </div>
        <div className={`glass-card p-3 text-center ${thisWeekFamily ? "ring-1 ring-success/30" : ""}`}>
          <span className="text-lg">👨‍👩‍👦</span>
          <p className="text-xs font-medium mt-1">Estudo em Família</p>
          <p className={`text-[10px] mt-0.5 ${thisWeekFamily ? "text-success" : "text-muted-foreground"}`}>
            {thisWeekFamily ? "✓ Feito esta semana" : "Pendente"}
          </p>
        </div>
      </div>

      {/* Add weekly study */}
      <button
        onClick={() => setShowStudyForm(!showStudyForm)}
        className="w-full border border-dashed border-border rounded-lg p-3 text-sm text-muted-foreground hover:text-foreground hover:border-primary/30 transition-colors flex items-center justify-center gap-1"
      >
        <Plus className="w-4 h-4" /> Registrar estudo semanal
      </button>

      {showStudyForm && (
        <div className="glass-card p-4 space-y-3">
          <div className="flex gap-2">
            {(["personal", "family"] as const).map((type) => (
              <button
                key={type}
                onClick={() => setStudyForm({ ...studyForm, type })}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                  studyForm.type === type ? "bg-primary/15 text-primary" : "bg-secondary text-muted-foreground"
                }`}
              >
                {type === "personal" ? "📝 Pessoal" : "👨‍👩‍👦 Família"}
              </button>
            ))}
          </div>
          <input
            value={studyForm.topic}
            onChange={(e) => setStudyForm({ ...studyForm, topic: e.target.value })}
            placeholder="Assunto estudado..."
            className="w-full bg-input border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <textarea
            value={studyForm.notes}
            onChange={(e) => setStudyForm({ ...studyForm, notes: e.target.value })}
            placeholder="Anotações..."
            rows={2}
            className="w-full bg-input border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none resize-none"
          />
          <button onClick={addWeeklyStudy} className="w-full bg-primary text-primary-foreground rounded-lg py-2.5 text-sm font-medium">
            Salvar
          </button>
        </div>
      )}

      {/* Recent readings */}
      {recentReadings.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-muted-foreground mb-2">Leituras recentes</h4>
          <div className="space-y-1.5">
            {recentReadings.map((r) => (
              <div key={r.id} className="glass-card p-2.5 flex items-center gap-2 text-sm">
                <Check className="w-3.5 h-3.5 text-success" />
                <span className="flex-1">{r.chapters}</span>
                <span className="text-[10px] text-muted-foreground">
                  {new Date(r.date + "T12:00:00").toLocaleDateString("pt-BR")}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
