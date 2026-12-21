import { i18n } from "./i18n";
import type { ProjectInfo } from "./types";
import type { UnsavedWork } from "./unsavedWork";

export interface RemovalGroups {
  // Copies and worktrees: their folder goes with them.
  deleted: ProjectInfo[];
  // Originals: only the lpm entry goes; the folder stays on disk.
  kept: ProjectInfo[];
}

export function partitionRemoval(projects: ProjectInfo[]): RemovalGroups {
  return {
    deleted: projects.filter((p) => p.parentName),
    kept: projects.filter((p) => !p.parentName),
  };
}

export function removalTitle(total: number): string {
  return i18n.t("git:removalTitle", { count: total, number: total.toLocaleString() });
}

export function removalSummary({ deleted, kept }: RemovalGroups): string {
  const parts: string[] = [];
  if (deleted.length > 0) {
    parts.push(
      i18n.t("git:removedFolder", { count: deleted.length, number: deleted.length.toLocaleString() }),
    );
  }
  if (kept.length > 0) {
    parts.push(
      i18n.t("git:keptEntry", { count: kept.length, number: kept.length.toLocaleString() }),
    );
  }
  return parts.join(" ");
}

export const removalConfirmPhrase = (total: number) => `delete ${total}`;

// Short labels for a row: what deleting this copy throws away.
export function unsavedWorkPills(work: UnsavedWork): string[] {
  const pills: string[] = [];
  const uncommitted = work.changed + work.untracked;
  if (uncommitted > 0) pills.push(i18n.t("git:uncommittedFile", { count: uncommitted, number: uncommitted.toLocaleString() }));
  if (work.unpushed > 0) {
    pills.push(
      work.base
        ? i18n.t("git:commitNotOn", { count: work.unpushed, number: work.unpushed.toLocaleString(), base: work.base })
        : i18n.t("git:unpushedCommit", { count: work.unpushed, number: work.unpushed.toLocaleString() }),
    );
  }
  return pills;
}

// What deleting a folder but not its projects does.
export function folderKeepText(projects: number): string {
  if (projects === 0) return i18n.t("git:folderEmpty");
  return i18n.t("git:folderMove", { count: projects, number: projects.toLocaleString() });
}

export const deleteWithProjectsLabel = (projects: number) =>
  i18n.t("git:deleteFolderProjects", { count: projects, number: projects.toLocaleString() });
