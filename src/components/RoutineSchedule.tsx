import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Check, Clock } from "lucide-react";
import { storage, RoutineItem } from "@/lib/storage";

const categories = [
  { value: "estudo", label: "📚 Estudo" },
  { value: "exercicio", label: "💪 Exercício" },
  { value: "trabalho", label: "💼 Trabalho" },
  { value: "pessoal", label: "🏠 Pessoal" },
  { value: "lazer", label: "🎮 Lazer" },
  { value: "saude", label: "❤️ Saúde" },
];

export default function RoutineSchedule({ compact = false }: { compact?: boolean }) {
  const [items, setItems] = useState<RoutineItem[]>([]);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ time: "08:00", title: "", duration: 30, category: "pessoal" });

  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    setItems(storage.getRoutine());
  }, []);

  const save = (data: RoutineItem[]) => {
    setItems(data);
    storage.setRoutine(data);
  };

  const addItem = () => {
    if (!form.title.trim()) return;
    const item: RoutineItem = {
      id: Date.now().toString(),
      time: form.time,
      title: form.title.trim(),
      duration: form.duration,
      category: form.category,
      completed: false,
      day: today,
    };
    const updated = [...items, item].sort((a, b) => a.time.localeCompare(b.time));
    save(updated);
    setForm({ time: "08:00", title: "", duration: 30, category: "pessoal" });
    setAdding(false);
  };

  const toggle = (id: string) => {
    save(items.map((i) => (i.id === id ? { ...i, completed: !i.completed } : i)));
  };

  const remove = (id: string) => {
    save(items.filter((i) => i.id !== id));
  };

  const todayItems = items.filter((i) => i.day === today).sort((a, b) => a.time.localeCompare(b.time));
  const display = compact ? todayItems.slice(0, 4) : todayItems;

  const now = new Date();
  const currentTime = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`;

  return (
    <div>
      {!compact && (
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Rotina de Hoje</h2>
          <button onClick={() => setAdding(!adding)} className="text-primary hover:opacity-80">
            <Plus className="w-5 h-5" />
          </button>
        </div>
      )}

      {adding && !compact && (
        <div className="glass-card p-4 mb-4 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <input
              type="time"
              value={form.time}
              onChange={(e) => setForm({ ...form, time: e.target.value })}
              className="bg-input border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none"
            />
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="bg-input border border-border rounded-lg px-2 py-2 text-sm text-foreground focus:outline-none"
            >
              {categories.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>
          <input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="O que fazer..."
            className="w-full bg-input border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={form.duration}
              onChange={(e) => setForm({ ...form, duration: Number(e.target.value) })}
              className="w-20 bg-input border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none"
              min={5}
              step={5}
            />
            <span className="text-xs text-muted-foreground">minutos</span>
            <button onClick={addItem} className="ml-auto bg-primary text-primary-foreground rounded-lg px-4 py-2 text-sm font-medium">
              Adicionar
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {display.map((item, i) => {
          const cat = categories.find((c) => c.value === item.category);
          const isPast = item.time < currentTime;
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${
                item.completed
                  ? "bg-muted/30 border-border/30"
                  : isPast && !item.completed
                  ? "bg-destructive/5 border-destructive/20"
                  : "bg-card border-border"
              }`}
            >
              <button onClick={() => toggle(item.id)} className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                item.completed ? "bg-primary border-primary" : "border-muted-foreground/40 hover:border-primary"
              }`}>
                {item.completed && <Check className="w-3 h-3 text-primary-foreground" />}
              </button>
              <span className="text-xs font-mono text-muted-foreground w-12">{item.time}</span>
              <span className={`flex-1 text-sm ${item.completed ? "line-through text-muted-foreground" : ""}`}>
                {item.title}
              </span>
              <span className="text-xs">{cat?.label.split(" ")[0]}</span>
              <span className="text-[10px] text-muted-foreground">{item.duration}min</span>
              {!compact && (
                <button onClick={() => remove(item.id)} className="text-muted-foreground hover:text-destructive">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </motion.div>
          );
        })}
        {display.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-6">
            {compact ? "Nenhum item na rotina" : "Monte sua rotina do dia! ⏰"}
          </p>
        )}
      </div>
    </div>
  );
}
