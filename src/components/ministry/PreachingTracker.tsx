import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { Plus, Clock, Users, Play, Square, BookOpen } from "lucide-react";
import { storage, PreachingEntry } from "@/lib/storage";

export default function PreachingTracker() {
  const [entries, setEntries] = useState<PreachingEntry[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [timer, setTimer] = useState<{ running: boolean; start: number; elapsed: number }>({
    running: false,
    start: 0,
    elapsed: 0,
  });
  const [form, setForm] = useState({
    hours: 0,
    minutes: 0,
    placements: 0,
    videos: 0,
    returnVisits: 0,
    studies: 0,
    notes: "",
  });

  useEffect(() => {
    setEntries(storage.getPreachingEntries());
  }, []);

  // Timer interval
  useEffect(() => {
    if (!timer.running) return;
    const interval = setInterval(() => {
      setTimer((t) => ({ ...t, elapsed: Date.now() - t.start }));
    }, 1000);
    return () => clearInterval(interval);
  }, [timer.running]);

  const save = (data: PreachingEntry[]) => {
    setEntries(data);
    storage.setPreachingEntries(data);
  };

  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  const monthlyStats = useMemo(() => {
    const monthEntries = entries.filter((e) => e.date.startsWith(currentMonth));
    return {
      totalHours: monthEntries.reduce((s, e) => s + e.hours + e.minutes / 60, 0),
      placements: monthEntries.reduce((s, e) => s + e.placements, 0),
      videos: monthEntries.reduce((s, e) => s + e.videos, 0),
      returnVisits: monthEntries.reduce((s, e) => s + e.returnVisits, 0),
      studies: monthEntries.reduce((s, e) => s + e.studies, 0),
      entries: monthEntries.length,
    };
  }, [entries, currentMonth]);

  const goal = 50;
  const progress = Math.min((monthlyStats.totalHours / goal) * 100, 100);
  const remaining = Math.max(goal - monthlyStats.totalHours, 0);

  const toggleTimer = () => {
    if (timer.running) {
      const totalMin = Math.floor(timer.elapsed / 60000);
      setForm((f) => ({
        ...f,
        hours: f.hours + Math.floor(totalMin / 60),
        minutes: f.minutes + (totalMin % 60),
      }));
      setTimer({ running: false, start: 0, elapsed: 0 });
      setShowForm(true);
    } else {
      setTimer({ running: true, start: Date.now(), elapsed: 0 });
    }
  };

  const formatTimer = (ms: number) => {
    const s = Math.floor(ms / 1000);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
  };

  const addEntry = () => {
    const totalMinutes = form.hours * 60 + form.minutes;
    if (totalMinutes <= 0) return;
    const entry: PreachingEntry = {
      id: Date.now().toString(),
      date: new Date().toISOString().split("T")[0],
      hours: Math.floor(totalMinutes / 60),
      minutes: totalMinutes % 60,
      placements: form.placements,
      videos: form.videos,
      returnVisits: form.returnVisits,
      studies: form.studies,
      notes: form.notes,
    };
    save([entry, ...entries]);
    setForm({ hours: 0, minutes: 0, placements: 0, videos: 0, returnVisits: 0, studies: 0, notes: "" });
    setShowForm(false);
  };

  const recentEntries = entries.filter((e) => e.date.startsWith(currentMonth)).slice(0, 5);

  return (
    <div className="space-y-4">
      {/* Monthly progress */}
      <div className="glass-card p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold flex items-center gap-2">
            <Clock className="w-4 h-4 text-primary" /> Horas do Mês
          </h3>
          <span className="text-xs text-muted-foreground">
            Meta: {goal}h (Pioneiro Regular)
          </span>
        </div>
        <div className="text-center mb-3">
          <span className="text-3xl font-bold font-mono text-primary">
            {monthlyStats.totalHours.toFixed(1)}
          </span>
          <span className="text-lg text-muted-foreground">/{goal}h</span>
        </div>
        <div className="h-3 rounded-full bg-muted overflow-hidden mb-2">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.8 }}
          />
        </div>
        <div className="flex justify-between text-[10px] text-muted-foreground">
          <span>{progress.toFixed(0)}% completo</span>
          <span>Faltam {remaining.toFixed(1)}h</span>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-4 gap-2">
        {[
          { label: "Publicações", value: monthlyStats.placements, icon: "📖" },
          { label: "Vídeos", value: monthlyStats.videos, icon: "🎬" },
          { label: "Revisitas", value: monthlyStats.returnVisits, icon: "🔄" },
          { label: "Estudos", value: monthlyStats.studies, icon: "📚" },
        ].map((s) => (
          <div key={s.label} className="glass-card p-2.5 text-center">
            <span className="text-sm">{s.icon}</span>
            <p className="text-lg font-bold font-mono">{s.value}</p>
            <p className="text-[9px] text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Timer */}
      <div className="glass-card p-4 text-center">
        <p className="text-xs text-muted-foreground mb-2">Cronômetro de pregação</p>
        <p className="text-2xl font-mono font-bold mb-3">
          {timer.running ? formatTimer(timer.elapsed) : "00:00:00"}
        </p>
        <button
          onClick={toggleTimer}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm transition-colors ${
            timer.running
              ? "bg-destructive text-destructive-foreground"
              : "bg-primary text-primary-foreground"
          }`}
        >
          {timer.running ? (
            <>
              <Square className="w-4 h-4" /> Parar
            </>
          ) : (
            <>
              <Play className="w-4 h-4" /> Iniciar
            </>
          )}
        </button>
      </div>

      {/* Add manual */}
      <button
        onClick={() => setShowForm(!showForm)}
        className="w-full border border-dashed border-border rounded-lg p-3 text-sm text-muted-foreground hover:text-foreground hover:border-primary/30 transition-colors flex items-center justify-center gap-1"
      >
        <Plus className="w-4 h-4" /> Registrar horas manualmente
      </button>

      {showForm && (
        <div className="glass-card p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-muted-foreground">Horas</label>
              <input
                type="number"
                min={0}
                value={form.hours}
                onChange={(e) => setForm({ ...form, hours: +e.target.value })}
                className="w-full bg-input border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Minutos</label>
              <input
                type="number"
                min={0}
                max={59}
                value={form.minutes}
                onChange={(e) => setForm({ ...form, minutes: +e.target.value })}
                className="w-full bg-input border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { key: "placements", label: "Publicações" },
              { key: "videos", label: "Vídeos" },
              { key: "returnVisits", label: "Revisitas" },
              { key: "studies", label: "Estudos" },
            ].map((f) => (
              <div key={f.key}>
                <label className="text-xs text-muted-foreground">{f.label}</label>
                <input
                  type="number"
                  min={0}
                  value={form[f.key as keyof typeof form] as number}
                  onChange={(e) => setForm({ ...form, [f.key]: +e.target.value })}
                  className="w-full bg-input border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none"
                />
              </div>
            ))}
          </div>
          <textarea
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Observações do dia..."
            rows={2}
            className="w-full bg-input border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none resize-none"
          />
          <button
            onClick={addEntry}
            className="w-full bg-primary text-primary-foreground rounded-lg py-2.5 text-sm font-medium"
          >
            Salvar registro
          </button>
        </div>
      )}

      {/* Recent entries */}
      {recentEntries.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-muted-foreground mb-2">Registros recentes</h4>
          <div className="space-y-2">
            {recentEntries.map((e) => (
              <div key={e.id} className="glass-card p-3 flex items-center gap-3">
                <div className="flex-1">
                  <p className="text-sm font-medium">
                    {e.hours}h {e.minutes > 0 ? `${e.minutes}min` : ""}
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    {new Date(e.date + "T12:00:00").toLocaleDateString("pt-BR")} • {e.placements} pub • {e.returnVisits} rev • {e.studies} est
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
