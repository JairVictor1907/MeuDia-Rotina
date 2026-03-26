import { useState, useEffect } from "react";
import { Plus, Target, Star, Trash2 } from "lucide-react";
import { storage, SpiritualGoal } from "@/lib/storage";

const categoryLabels: Record<SpiritualGoal["category"], { label: string; icon: string }> = {
  service: { label: "Serviço", icon: "⚡" },
  personal: { label: "Pessoal", icon: "🌱" },
  theocratic: { label: "Teocrático", icon: "🏛️" },
};

const statusLabels: Record<SpiritualGoal["status"], { label: string; color: string }> = {
  not_started: { label: "Não iniciada", color: "text-muted-foreground" },
  in_progress: { label: "Em progresso", color: "text-info" },
  achieved: { label: "Alcançada!", color: "text-success" },
};

const statusOrder: SpiritualGoal["status"][] = ["not_started", "in_progress", "achieved"];

const defaultGoalSuggestions = [
  "Ser servo ministerial",
  "Ir para Betel",
  "Participar em construção",
  "Ser evangelizador",
  "Aprender outro idioma para pregar",
  "Melhorar na leitura pública",
  "Dar mais comentários nas reuniões",
  "Iniciar mais estudos bíblicos",
  "Ser designado para mais partes na reunião",
];

export default function SpiritualGoals() {
  const [goals, setGoals] = useState<SpiritualGoal[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "theocratic" as SpiritualGoal["category"],
  });

  useEffect(() => {
    setGoals(storage.getSpiritualGoals());
  }, []);

  const save = (data: SpiritualGoal[]) => {
    setGoals(data);
    storage.setSpiritualGoals(data);
  };

  const addGoal = () => {
    if (!form.title.trim()) return;
    const goal: SpiritualGoal = {
      id: Date.now().toString(),
      title: form.title.trim(),
      description: form.description,
      category: form.category,
      status: "not_started",
      createdAt: new Date().toISOString(),
    };
    save([goal, ...goals]);
    setForm({ title: "", description: "", category: "theocratic" });
    setShowForm(false);
  };

  const cycleStatus = (id: string) => {
    save(
      goals.map((g) => {
        if (g.id !== id) return g;
        const idx = statusOrder.indexOf(g.status);
        return { ...g, status: statusOrder[(idx + 1) % statusOrder.length] };
      })
    );
  };

  const deleteGoal = (id: string) => {
    if (!confirm("Remover esta meta?")) return;
    save(goals.filter((g) => g.id !== id));
  };

  const activeGoals = goals.filter((g) => g.status !== "achieved");
  const achievedGoals = goals.filter((g) => g.status === "achieved");

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <Target className="w-4 h-4 text-primary" /> Metas Espirituais
        </h3>
        <span className="text-xs text-muted-foreground">
          {achievedGoals.length} alcançadas
        </span>
      </div>

      {goals.length === 0 && !showForm && (
        <div className="text-center py-6">
          <p className="text-sm text-muted-foreground mb-3">
            Defina suas metas espirituais para crescer no serviço a Jeová 🌟
          </p>
          <div className="flex flex-wrap gap-1.5 justify-center">
            {defaultGoalSuggestions.slice(0, 5).map((s) => (
              <button
                key={s}
                onClick={() => { setForm({ ...form, title: s }); setShowForm(true); }}
                className="text-xs bg-secondary text-muted-foreground px-2.5 py-1 rounded-full hover:text-foreground transition-colors"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Active goals */}
      {activeGoals.map((goal) => {
        const cat = categoryLabels[goal.category];
        const st = statusLabels[goal.status];
        return (
          <div key={goal.id} className="glass-card p-3">
            <div className="flex items-start gap-2">
              <button
                onClick={() => cycleStatus(goal.id)}
                className={`text-xs px-2 py-1 rounded-md font-medium ${st.color} bg-secondary hover:opacity-80 transition-opacity mt-0.5 shrink-0`}
              >
                {st.label}
              </button>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">{goal.title}</p>
                {goal.description && (
                  <p className="text-xs text-muted-foreground mt-0.5">{goal.description}</p>
                )}
                <p className="text-[10px] text-muted-foreground mt-1">
                  {cat.icon} {cat.label}
                </p>
              </div>
              <button onClick={() => deleteGoal(goal.id)} className="text-muted-foreground hover:text-destructive shrink-0">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        );
      })}

      {/* Achieved */}
      {achievedGoals.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-1">
            <Star className="w-3.5 h-3.5" /> Alcançadas
          </h4>
          {achievedGoals.map((goal) => (
            <div key={goal.id} className="glass-card p-3 mb-2 opacity-75">
              <div className="flex items-center gap-2">
                <span className="text-success text-sm">✓</span>
                <span className="text-sm line-through flex-1">{goal.title}</span>
                <button onClick={() => deleteGoal(goal.id)} className="text-muted-foreground hover:text-destructive">
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <button
        onClick={() => setShowForm(!showForm)}
        className="w-full border border-dashed border-border rounded-lg p-3 text-sm text-muted-foreground hover:text-foreground hover:border-primary/30 transition-colors flex items-center justify-center gap-1"
      >
        <Plus className="w-4 h-4" /> Nova meta
      </button>

      {showForm && (
        <div className="glass-card p-4 space-y-3">
          <input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Qual é sua meta?"
            className="w-full bg-input border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Descreva os passos para alcançar..."
            rows={2}
            className="w-full bg-input border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none resize-none"
          />
          <div className="flex gap-2">
            {(["service", "personal", "theocratic"] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setForm({ ...form, category: cat })}
                className={`flex-1 py-2 rounded-lg text-xs font-medium transition-colors ${
                  form.category === cat ? "bg-primary/15 text-primary" : "bg-secondary text-muted-foreground"
                }`}
              >
                {categoryLabels[cat].icon} {categoryLabels[cat].label}
              </button>
            ))}
          </div>
          <button onClick={addGoal} className="w-full bg-primary text-primary-foreground rounded-lg py-2.5 text-sm font-medium">
            Adicionar meta
          </button>
        </div>
      )}
    </div>
  );
}
