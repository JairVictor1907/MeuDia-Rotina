import { storage } from "@/lib/storage";
import { Sparkles } from "lucide-react";

export default function DailyMotivation() {
  const quote = storage.getMotivation();

  return (
    <div className="glass-card p-5 relative overflow-hidden">
      <div className="ambient-glow absolute inset-0 pointer-events-none" />
      <div className="relative flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center flex-shrink-0">
          <Sparkles className="w-5 h-5 text-primary" />
        </div>
        <div>
          <p className="text-xs text-muted-foreground font-medium mb-1">Motivação do dia</p>
          <p className="text-sm font-medium text-foreground/90 leading-relaxed italic">
            "{quote}"
          </p>
        </div>
      </div>
    </div>
  );
}
