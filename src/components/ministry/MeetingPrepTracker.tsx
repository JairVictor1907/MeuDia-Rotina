import { useState, useEffect } from "react";
import { Plus, Check, FileText } from "lucide-react";
import { storage, MeetingPrep } from "@/lib/storage";

const meetingTypes = {
  midweek: { label: "Reunião de Meio de Semana (Quinta)", icon: "📋" },
  weekend: { label: "Reunião de Fim de Semana (Sábado)", icon: "🎤" },
};

export default function MeetingPrepTracker() {
  const [preps, setPreps] = useState<MeetingPrep[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    type: "midweek" as "midweek" | "weekend",
    title: "",
    notes: "",
  });

  useEffect(() => {
    setPreps(storage.getMeetingPreps());
  }, []);

  const save = (data: MeetingPrep[]) => {
    setPreps(data);
    storage.setMeetingPreps(data);
  };

  const today = new Date().toISOString().split("T")[0];

  const addPrep = () => {
    if (!form.title.trim()) return;
    const prep: MeetingPrep = {
      id: Date.now().toString(),
      date: today,
      type: form.type,
      title: form.title.trim(),
      notes: form.notes,
      completed: true,
    };
    save([prep, ...preps]);
    setForm({ type: "midweek", title: "", notes: "" });
    setShowForm(false);
  };

  const toggleCompleted = (id: string) => {
    save(preps.map((p) => (p.id === id ? { ...p, completed: !p.completed } : p)));
  };

  // Get this week's preps
  const startOfWeek = new Date();
  startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
  const weekStart = startOfWeek.toISOString().split("T")[0];
  const thisWeekPreps = preps.filter((p) => p.date >= weekStart);
  const midweekDone = thisWeekPreps.some((p) => p.type === "midweek" && p.completed);
  const weekendDone = thisWeekPreps.some((p) => p.type === "weekend" && p.completed);

  return (
    <div className="space-y-4">
      {/* Status cards */}
      <div className="grid grid-cols-2 gap-3">
        <div className={`glass-card p-3 text-center ${midweekDone ? "ring-1 ring-success/30" : ""}`}>
          <span className="text-lg">📋</span>
          <p className="text-xs font-medium mt-1">Meio de Semana</p>
          <p className={`text-[10px] mt-0.5 ${midweekDone ? "text-success" : "text-warning"}`}>
            {midweekDone ? "✓ Preparado" : "⏳ Pendente"}
          </p>
        </div>
        <div className={`glass-card p-3 text-center ${weekendDone ? "ring-1 ring-success/30" : ""}`}>
          <span className="text-lg">🎤</span>
          <p className="text-xs font-medium mt-1">Fim de Semana</p>
          <p className={`text-[10px] mt-0.5 ${weekendDone ? "text-success" : "text-warning"}`}>
            {weekendDone ? "✓ Preparado" : "⏳ Pendente"}
          </p>
        </div>
      </div>

      <div className="glass-card p-4">
        <p className="text-xs text-muted-foreground mb-2">💡 Dica</p>
        <p className="text-xs text-muted-foreground">
          Prepare-se usando o app <strong>JW Library</strong> ou <strong>jw.org</strong>. Anote os pontos principais aqui para revisar antes da reunião.
        </p>
      </div>

      {/* Add prep */}
      <button
        onClick={() => setShowForm(!showForm)}
        className="w-full border border-dashed border-border rounded-lg p-3 text-sm text-muted-foreground hover:text-foreground hover:border-primary/30 transition-colors flex items-center justify-center gap-1"
      >
        <Plus className="w-4 h-4" /> Adicionar preparação
      </button>

      {showForm && (
        <div className="glass-card p-4 space-y-3">
          <div className="flex gap-2">
            {(["midweek", "weekend"] as const).map((type) => (
              <button
                key={type}
                onClick={() => setForm({ ...form, type })}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                  form.type === type ? "bg-primary/15 text-primary" : "bg-secondary text-muted-foreground"
                }`}
              >
                {meetingTypes[type].icon} {type === "midweek" ? "Quinta" : "Sábado"}
              </button>
            ))}
          </div>
          <input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Tema / Parte da reunião..."
            className="w-full bg-input border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <textarea
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Pontos principais, respostas, pesquisa..."
            rows={4}
            className="w-full bg-input border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none resize-none"
          />
          <button onClick={addPrep} className="w-full bg-primary text-primary-foreground rounded-lg py-2.5 text-sm font-medium">
            Salvar preparação
          </button>
        </div>
      )}

      {/* Recent preps */}
      {preps.slice(0, 8).length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-muted-foreground mb-2">Preparações recentes</h4>
          <div className="space-y-2">
            {preps.slice(0, 8).map((p) => (
              <div key={p.id} className="glass-card p-3">
                <div className="flex items-center gap-2">
                  <button onClick={() => toggleCompleted(p.id)}>
                    <Check className={`w-4 h-4 ${p.completed ? "text-success" : "text-muted-foreground"}`} />
                  </button>
                  <span className="text-sm">{meetingTypes[p.type].icon}</span>
                  <span className="flex-1 text-sm font-medium">{p.title}</span>
                  <span className="text-[10px] text-muted-foreground">
                    {new Date(p.date + "T12:00:00").toLocaleDateString("pt-BR")}
                  </span>
                </div>
                {p.notes && (
                  <p className="text-xs text-muted-foreground mt-2 ml-6 whitespace-pre-wrap">{p.notes}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
