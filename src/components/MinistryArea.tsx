import { useState } from "react";
import { Clock, BookOpen, FileText, Users, Target, MessageSquare } from "lucide-react";
import PreachingTracker from "./ministry/PreachingTracker";
import BibleReadingTracker from "./ministry/BibleReadingTracker";
import MeetingPrepTracker from "./ministry/MeetingPrepTracker";
import BibleStudentsManager from "./ministry/BibleStudentsManager";
import SpiritualGoals from "./ministry/SpiritualGoals";
import FieldServicePrep from "./ministry/FieldServicePrep";

const tabs = [
  { id: "preaching" as const, label: "Pregação", icon: Clock },
  { id: "bible" as const, label: "Bíblia", icon: BookOpen },
  { id: "meetings" as const, label: "Reuniões", icon: FileText },
  { id: "students" as const, label: "Estudantes", icon: Users },
  { id: "goals" as const, label: "Metas", icon: Target },
  { id: "field" as const, label: "Campo", icon: MessageSquare },
];

type TabId = (typeof tabs)[number]["id"];

export default function MinistryArea() {
  const [view, setView] = useState<TabId>("preaching");

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <h2 className="text-lg font-semibold">⛪ Vida Espiritual</h2>
      </div>

      {/* Tab navigation - scrollable on mobile */}
      <div className="flex gap-1.5 mb-4 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-hide">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setView(tab.id)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              view === tab.id
                ? "bg-primary/15 text-primary"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary"
            }`}
          >
            <tab.icon className="w-3.5 h-3.5" />
            {tab.label}
          </button>
        ))}
      </div>

      {view === "preaching" && <PreachingTracker />}
      {view === "bible" && <BibleReadingTracker />}
      {view === "meetings" && <MeetingPrepTracker />}
      {view === "students" && <BibleStudentsManager />}
      {view === "goals" && <SpiritualGoals />}
      {view === "field" && <FieldServicePrep />}
    </div>
  );
}
