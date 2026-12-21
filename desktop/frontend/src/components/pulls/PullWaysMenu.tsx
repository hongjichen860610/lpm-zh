import { i18n, useCoreText } from "../../i18n";
import { ArrowRight, Copy, FileDiff, GitBranch, MessageSquare, SearchCheck } from "lucide-react";
import { pullChatAgent } from "../../pullChat";
import type { ProjectPull } from "../../pulls";
import type { PullWay } from "../../pullWays";
import { useAppStore } from "../../store/app";
import { displayNameForProjectName } from "../ProjectNameDisplay";
import { ContextMenuShell } from "../ui/ContextMenuShell";
import { PullWayItem } from "./PullWayItem";

interface PullWaysMenuProps {
  anchor: HTMLElement;
  pull: ProjectPull;
  projectName: string;
  canCopy: boolean;
  /** Another of the project's copies, already on its branch. */
  holder: string | null;
  onPick: (way: PullWay) => void;
  onOpenHolder: () => void;
  onClose: () => void;
}

const WIDTH = 340;
const HEADING = "px-2.5 pb-1 text-[11px] font-medium text-[var(--text-muted)]";

function changesSize({ changedFiles, additions = 0, deletions = 0 }: ProjectPull) {
  if (changedFiles === undefined) return i18n.t("git:sideFiles");
  return (
    <>
      {i18n.t("git:fileCount", { count: changedFiles })}, <span className="text-[var(--accent-green-text)]">+{additions}</span>{" "}
      <span className="text-[var(--accent-red-text)]">−{deletions}</span>
    </>
  );
}

export function PullWaysMenu({
  anchor,
  pull,
  projectName,
  canCopy,
  holder,
  onPick,
  onOpenHolder,
  onClose,
}: PullWaysMenuProps) {
  const tr = useCoreText();
  const projects = useAppStore((s) => s.projects);
  const project = displayNameForProjectName(projectName, projects);
  return (
    <ContextMenuShell anchor={anchor} align="end" minWidth={WIDTH} onClose={onClose}>
      <div className="px-1.5 py-0.5" style={{ width: WIDTH }}>
        <div className={`${HEADING} pt-1.5`}>{tr("git:here")}</div>
        <PullWayItem
          Icon={MessageSquare}
          label={tr("git:ask")}
          detail={tr("git:discuss", { agent: pullChatAgent(projectName) })}
          onClick={() => onPick("ask")}
        />
        <PullWayItem
          Icon={SearchCheck}
          label={tr("git:reviewPR")}
          detail={tr("git:problems")}
          onClick={() => onPick("review")}
        />
        <PullWayItem Icon={FileDiff} label={tr("git:readChanges")} detail={changesSize(pull)} onClick={() => onPick("read")} />
        {(canCopy || holder) && (
          <>
            <div className="mx-1 my-1.5 h-px bg-[var(--border)]" />
            <div className={`${HEADING} pt-1`}>{tr("git:separate")}</div>
          </>
        )}
        {holder && (
          <PullWayItem
            Icon={ArrowRight}
            accent
            label={tr("git:openProject", { project: displayNameForProjectName(holder, projects) })}
            detail={tr("git:alreadyBranch")}
            onClick={onOpenHolder}
          />
        )}
        {canCopy && (
          <>
            <PullWayItem
              Icon={GitBranch}
              accent
              label={tr("git:inTree")}
              detail={tr("git:shares", { project })}
              onClick={() => onPick("worktree")}
            />
            <PullWayItem
              Icon={Copy}
              accent
              label={tr("git:inCopy")}
              detail={tr("git:fullCopy", { project })}
              onClick={() => onPick("duplicate")}
            />
          </>
        )}
      </div>
    </ContextMenuShell>
  );
}
