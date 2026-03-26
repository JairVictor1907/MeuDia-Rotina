import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { storage, Habit } from "@/lib/storage";
import { Plus, X } from "lucide-react";

export default function HabitTracker({ compact = false }: { compact?: boolean }) {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newIcon, setNewIcon] = useState("⭐");

  useEffect(() => {
    setHabits(storage.getHabits());
  }, []);

  const save = (h: Habit[]) => {
    setHabits(h);
    storage.setHabits(h);
  };

  const today = new Date().toDateString();

  const toggleToday = (id: string) => {
    save(
      habits.map((h) => {
        if (h.id !== id) return h;
        const done = h.completedDates.includes(today);
        const completedDates = done
          ? h.completedDates.filter((d) => d !== today)
          : [...h.completedDates, today];
        // simple streak calc
        let streak = 0;
        const d = new Date();
        while (true) {
          if (completedDates.includes(d.toDateString())) {
            streak++;
            d.setDate(d.getDate() - 1);
          } else break;
        }
        return { ...h, completedDates, streak };
      })
    );
  };

  const addHabit = () => {
    if (!newName.trim()) return;
    const habit: Habit = {
      id: Date.now().toString(),
      name: newName.trim(),
      icon: newIcon,
      completedDates: [],
      streak: 0,
      color: "primary",
    };
    save([...habits, habit]);
    setNewName("");
    setNewIcon("⭐");
    setAdding(false);
  };

  const removeHabit = (id: string) => {
    save(habits.filter((h) => h.id !== id));
  };

  const displayHabits = compact ? habits.slice(0, 5) : habits;

  return (
    <div>
      {!compact && (
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Hábitos Diários</h2>
          <button
            onClick={() => setAdding(!adding)}
            className="text-primary hover:opacity-80 transition-opacity"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      )}

      {adding && !compact && (
        <div className="flex gap-2 mb-4 glass-card p-3">
          <input
            value={newIcon}
            onChange={(e) => setNewIcon(e.target.value)}
            className="w-12 bg-input border border-border rounded-lg px-2 py-1.5 text-center text-lg focus:outline-none"
            maxLength={2}
          />
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addHabit()}
            placeholder="Nome do hábito..."
            className="flex-1 bg-input border border-border rounded-lg px-3 py-1.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <button onClick={addHabit} className="bg-primary text-primary-foreground rounded-lg px-3 text-sm font-medium">
            Salvar
          </button>
        </div>
      )}

      <div className={compact ? "flex gap-3 overflow-x-auto pb-1" : "grid grid-cols-2 sm:grid-cols-3 gap-3"}>
        {displayHabits.map((habit) => {
          const done = habit.completedDates.includes(today);
          return (
            <motion.button
              key={habit.id}
              whileTap={{ scale: 0.95 }}
              onClick={() => toggleToday(habit.id)}
              className={`relative flex ${compact ? "flex-col items-center min-w-[70px] p-3" : "flex-col items-center p-4"} rounded-xl border transition-all duration-200 ${
                done
                  ? "bg-primary/15 border-primary/40"
                  : "bg-card border-border hover:border-primary/20"
              }`}
            >
              {!compact && (
                <button
                  onClick={(e) => { e.stopPropagation(); removeHabit(habit.id); }}
                  className="absolute top-1.5 right-1.5 text-muted-foreground/50 hover:text-destructive"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
              <span className={`text-2xl ${compact ? "text-xl" : ""} ${done ? "" : "grayscale opacity-60"} transition-all`}>
                {habit.icon}
              </span>
              <span className={`text-xs font-medium mt-1.5 ${done ? "text-primary" : "text-muted-foreground"}`}>
                {habit.name}
              </span>
              {habit.streak > 0 && (
                <span className="text-[10px] text-primary font-mono mt-0.5">
                  🔥 {habit.streak}
                </span>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
