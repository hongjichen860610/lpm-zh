import { useCoreText } from "../../i18n";
import { useAppStore } from "../../store/app";
import { openArchiveView, useProjectArchiveStore } from "../../store/projectArchive";
import type { ProjectInfo } from "../../types";
import { BarButton } from "../BarButton";
import { findParentProject, projectDisplayName } from "../ProjectNameDisplay";
import { StatusChip } from "../ui/StatusChip";

/** Above the archived project that is open for now: what that means, and the
 *  two ways out of it. Leaving for the Archive page closes it. */
export function ArchivedProjectBar({ project }: { project: ProjectInfo }) {
  const tr = useCoreText();
  const unarchive = useProjectArchiveStore((s) => s.unarchive);
  const running = useAppStore((s) => s.projects.some((p) => p.name === project.name && p.running));
  const parent = useAppStore((s) => findParentProject(project, s.projects));

  return (
    <div
      role="status"
      className="mb-2 flex items-center gap-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)]/40 px-3 py-1.5 text-[12px]"
    >
      <StatusChip tone="attention">{tr("workflow:archived")}</StatusChip>
      <span className="min-w-0 flex-1 truncate text-[var(--text-secondary)]">
        {tr("workflow:openFromTheArchiveItsAutomationsStay")}
      </span>
      <BarButton onClick={() => void unarchive([{ name: project.name, label: projectDisplayName(project, parent) }])}>
        {tr("workflow:unarchive")}
      </BarButton>
      <BarButton strong onClick={openArchiveView} title={running ? tr("workflow:stopsItsServicesAndClosesIt") : tr("workflow:closesIt")}>
        {tr("workflow:close")}
      </BarButton>
    </div>
  );
}
