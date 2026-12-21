import { useCoreText } from "../i18n";
import { GraduationCap } from "lucide-react";
import type { SidebarNavEntry } from "../components/SidebarNavRow";
import { openLessonsView } from "../components/lessons/lessonLinks";
import { CATALOG_LESSONS } from "../lessonCatalog";
import { useAppStore } from "../store/app";

export function useLessonsNavEntry(): SidebarNavEntry {
  const tr = useCoreText();
  const active = useAppStore((s) => s.view === "lessons");
  return {
    id: "lessons",
    label: tr("navigation:LessonsNavEntry"),
    icon: <GraduationCap size={14} strokeWidth={2} />,
    active,
    onSelect: openLessonsView,
    description: tr("navigation:lessonIntro", { amount: CATALOG_LESSONS.length }),
  };
}
