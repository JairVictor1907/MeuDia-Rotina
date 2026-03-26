import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Check, Flag } from "lucide-react";
import { storage, Task } from "@/lib/storage";

const priorityColors = {
  low: "text-info",
  medium: "text-primary",
  high: "text-destructive",
};

const priorityLabels = {
  low: "Baixa",
  medium: "Média",
  high: "Alta",
};

export default function TaskManager({ compact = false }: { compact?: boolean }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState("");
  const [priority, setPriority] = useState<Task["priority"]>("medium");

  useEffect(() => {
    setTasks(storage.getTasks());
  }, []);

  const save = (t: Task[]) => {
    setTasks(t);
    storage.setTasks(t);
  };

  const addTask = () => {
    if (!newTask.trim()) return;
    const task: Task = {
      id: Date.now().toString(),
      text: newTask.trim(),
      completed: false,
      priority,
      createdAt: new Date().toISOString(),
    };
    save([task, ...tasks]);
    setNewTask("");
  };

  const toggle = (id: string) => {
    save(tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  };

  const remove = (id: string) => {
    save(tasks.filter((t) => t.id !== id));
  };

  const today = tasks.filter(
    (t) => new Date(t.createdAt).toDateString() === new Date().toDateString()
  );
  const displayTasks = compact ? today.slice(0, 5) : tasks;
  const completedCount = today.filter((t) => t.completed).length;

  return (
    <div className={compact ? "" : "space-y-4"}>
      {!compact && (
        <div className="flex items-center gap-2 mb-4">
          <h2 className="text-lg font-semibold">Tarefas</h2>
          <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
            {completedCount}/{today.length} hoje
          </span>
        </div>
      )}

      {!compact && (
        <div className="flex gap-2 mb-4">
          <input
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTask()}
            placeholder="Nova tarefa..."
            className="flex-1 bg-input border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
          />
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as Task["priority"])}
            className="bg-input border border-border rounded-lg px-2 py-2 text-xs text-foreground focus:outline-none"
          >
            <option value="low">Baixa</option>
            <option value="medium">Média</option>
            <option value="high">Alta</option>
          </select>
          <button
            onClick={addTask}
            className="bg-primary text-primary-foreground rounded-lg px-3 py-2 hover:opacity-90 transition-opacity"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="space-y-2">
        <AnimatePresence>
          {displayTasks.map((task) => (
            <motion.div
              key={task.id}
              layout
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${
                task.completed
                  ? "bg-muted/30 border-border/30"
                  : "bg-card border-border hover:border-primary/20"
              }`}
            >
              <button
                onClick={() => toggle(task.id)}
                className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                  task.completed
                    ? "bg-primary border-primary"
                    : "border-muted-foreground/40 hover:border-primary"
                }`}
              >
                {task.completed && <Check className="w-3 h-3 text-primary-foreground" />}
              </button>
              <span
                className={`flex-1 text-sm ${
                  task.completed ? "line-through text-muted-foreground" : "text-foreground"
                }`}
              >
                {task.text}
              </span>
              <Flag className={`w-3.5 h-3.5 ${priorityColors[task.priority]}`} />
              {!compact && (
                <button
                  onClick={() => remove(task.id)}
                  className="text-muted-foreground hover:text-destructive transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
        {displayTasks.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-6">
            {compact ? "Nenhuma tarefa para hoje" : "Adicione sua primeira tarefa! 🎯"}
          </p>
        )}
      </div>
    </div>
  );
}
