import { useState, useEffect } from "react";
import { storage } from "@/lib/storage";
import DailyMotivation from "./DailyMotivation";
import TaskManager from "./TaskManager";
import HabitTracker from "./HabitTracker";
import RoutineSchedule from "./RoutineSchedule";
import { CheckCircle2, Flame, BookOpen, Target } from "lucide-react";

export default function Dashboard() {
  const [greeting, setGreeting] = useState("");
  const [quickStats, setQuickStats] = useState({ tasks: 0, done: 0, habits: 0, habitsDone: 0, studyMin: 0 });

  useEffect(() => {
    const h = new Date().getHours();
    setGreeting(h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite");

    const tasks = storage.getTasks();
    const habits = storage.getHabits();
    const sessions = storage.getStudySessions();
    const today = new Date().toDateString();
    const todayISO = new Date().toISOString().split("T")[0];
    const todayTasks = tasks.filter((t) => new Date(t.createdAt).toDateString() === today);

    setQuickStats({
      tasks: todayTasks.length,
      done: todayTasks.filter((t) => t.completed).length,
      habits: habits.length,
      habitsDone: habits.filter((h) => h.completedDates.includes(today)).length,
      studyMin: sessions.filter((s) => s.date.startsWith(todayISO)).reduce((s, x) => s + x.duration, 0),
    });
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">
          {greeting}! <span className="gradient-text">👋</span>
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}
        </p>
      </div>

      {/* Motivation */}
      <DailyMotivation />

      {/* Quick stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { icon: CheckCircle2, label: "Tarefas", value: `${quickStats.done}/${quickStats.tasks}` },
          { icon: Flame, label: "Hábitos", value: `${quickStats.habitsDone}/${quickStats.habits}` },
          { icon: BookOpen, label: "Estudo", value: `${quickStats.studyMin}min` },
        ].map((s) => (
          <div key={s.label} className="glass-card p-3 text-center">
            <s.icon className="w-4 h-4 text-primary mx-auto mb-1" />
            <p className="text-lg font-bold font-mono">{s.value}</p>
            <p className="text-[10px] text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Habits */}
      <div className="glass-card p-4">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <Target className="w-4 h-4 text-primary" /> Hábitos de hoje
        </h3>
        <HabitTracker compact />
      </div>

      {/* Today's routine */}
      <div className="glass-card p-4">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          🗓️ Rotina de hoje
        </h3>
        <RoutineSchedule compact />
      </div>

      {/* Tasks preview */}
      <div className="glass-card p-4">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          ✅ Tarefas do dia
        </h3>
        <TaskManager compact />
      </div>
    </div>
  );
}
