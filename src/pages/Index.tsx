import { useState } from "react";
import AppLayout from "@/components/AppLayout";
import Dashboard from "@/components/Dashboard";
import TaskManager from "@/components/TaskManager";
import HabitTracker from "@/components/HabitTracker";
import RoutineSchedule from "@/components/RoutineSchedule";
import NotesManager from "@/components/NotesManager";
import StudyArea from "@/components/StudyArea";
import MinistryArea from "@/components/MinistryArea";
import ProgressStats from "@/components/ProgressStats";

export default function Index() {
  const [page, setPage] = useState("dashboard");

  const renderPage = () => {
    switch (page) {
      case "dashboard":
        return <Dashboard />;
      case "tasks":
        return (
          <div className="space-y-6">
            <TaskManager />
            <div className="glass-card p-4">
              <HabitTracker />
            </div>
          </div>
        );
      case "routine":
        return <RoutineSchedule />;
      case "ministry":
        return <MinistryArea />;
      case "study":
        return <StudyArea />;
      case "notes":
        return <NotesManager />;
      case "stats":
        return <ProgressStats />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <AppLayout currentPage={page} onNavigate={setPage}>
      {renderPage()}
    </AppLayout>
  );
}
