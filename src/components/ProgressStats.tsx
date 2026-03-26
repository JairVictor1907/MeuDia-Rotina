import { useState, useEffect } from "react";
import { storage } from "@/lib/storage";
import { TrendingUp, CheckCircle2, Flame, BookOpen, Clock } from "lucide-react";

export default function ProgressStats() {
  const [stats, setStats] = useState({
    tasksToday: 0,
    tasksDone: 0,
    habitsToday: 0,
    habitsDone: 0,
    studySessions: 0,
    studyMinutes: 0,
    longestStreak: 0,
    topicsMastered: 0,
    totalTopics: 0,
  });

  useEffect(() => {
    const tasks = storage.getTasks();
    const habits = storage.getHabits();
    const sessions = storage.getStudySessions();
    const subjects = storage.getStudySubjects();
    const today = new Date().toDateString();
    const todayISO = new Date().toISOString().split("T")[0];

    const todayTasks = tasks.filter((t) => new Date(t.createdAt).toDateString() === today);
    const todaySessions = sessions.filter((s) => s.date.startsWith(todayISO));
    const allTopics = subjects.flatMap((s) => s.topics);

    setStats({
      tasksToday: todayTasks.length,
      tasksDone: todayTasks.filter((t) => t.completed).length,
      habitsToday: habits.length,
      habitsDone: habits.filter((h) => h.completedDates.includes(today)).length,
      studySessions: todaySessions.length,
      studyMinutes: todaySessions.reduce((sum, s) => sum + s.duration, 0),
      longestStreak: Math.max(0, ...habits.map((h) => h.streak)),
      topicsMastered: allTopics.filter((t) => t.status === "mastered").length,
      totalTopics: allTopics.length,
    });
  }, []);

  const cards = [
    {
      label: "Tarefas Hoje",
      value: `${stats.tasksDone}/${stats.tasksToday}`,
      icon: CheckCircle2,
      progress: stats.tasksToday > 0 ? (stats.tasksDone / stats.tasksToday) * 100 : 0,
    },
    {
      label: "Hábitos",
      value: `${stats.habitsDone}/${stats.habitsToday}`,
      icon: Flame,
      progress: stats.habitsToday > 0 ? (stats.habitsDone / stats.habitsToday) * 100 : 0,
    },
    {
      label: "Estudo Hoje",
      value: `${stats.studyMinutes} min`,
      icon: BookOpen,
      progress: Math.min(100, (stats.studyMinutes / 120) * 100), // goal: 2h
    },
    {
      label: "Tópicos Dominados",
      value: `${stats.topicsMastered}/${stats.totalTopics}`,
      icon: TrendingUp,
      progress: stats.totalTopics > 0 ? (stats.topicsMastered / stats.totalTopics) * 100 : 0,
    },
  ];

  return (
    <div>
      <h2 className="text-lg font-semibold mb-4">Progresso</h2>

      <div className="grid grid-cols-2 gap-3 mb-6">
        {cards.map((card) => (
          <div key={card.label} className="glass-card p-4">
            <div className="flex items-center gap-2 mb-3">
              <card.icon className="w-4 h-4 text-primary" />
              <span className="text-xs text-muted-foreground">{card.label}</span>
            </div>
            <p className="text-2xl font-bold font-mono text-foreground">{card.value}</p>
            <div className="mt-3 h-1.5 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-primary transition-all duration-500"
                style={{ width: `${card.progress}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Streak highlight */}
      <div className="glass-card p-5 flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-primary/15 flex items-center justify-center">
          <Flame className="w-7 h-7 text-primary" />
        </div>
        <div>
          <p className="text-sm text-muted-foreground">Maior sequência</p>
          <p className="text-3xl font-bold font-mono text-foreground">{stats.longestStreak} dias</p>
        </div>
      </div>

      {/* Study sessions */}
      <div className="mt-6">
        <h3 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
          <Clock className="w-4 h-4" /> Sessões recentes
        </h3>
        <div className="space-y-2">
          {storage.getStudySessions().slice(-5).reverse().map((session) => (
            <div key={session.id} className="flex items-center gap-3 p-3 rounded-lg bg-card border border-border">
              <span className="text-sm">🍅</span>
              <div className="flex-1">
                <p className="text-sm font-medium">{session.subject}</p>
                <p className="text-xs text-muted-foreground">
                  {new Date(session.date).toLocaleDateString("pt-BR")} • {session.duration} min
                </p>
              </div>
            </div>
          ))}
          {storage.getStudySessions().length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">
              Nenhuma sessão ainda. Use o Pomodoro! 🍅
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
