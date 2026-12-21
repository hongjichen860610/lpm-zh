import { i18n } from "./i18n";

export interface ConflictFile {
  path: string;
  // <<<<<<< lines left in the working copy.
  conflicts: number;
  // 1-based line of the first of them, 0 when none is left.
  firstLine: number;
  resolved: boolean;
}

export interface MergeState {
  merging: boolean;
  source: string;
  files: ConflictFile[];
  // The AI at work on them, whoever set it on them: this dialog or a phone.
  resolving?: { line: string };
  // Only the unmerged paths are known: a paired Mac on an older lpm.
  legacy?: boolean;
}

export type ConflictSide = "ours" | "theirs";

export function stateFromPaths(paths: string[]): MergeState {
  return {
    merging: false,
    source: "",
    legacy: true,
    files: paths.map((path) => ({ path, conflicts: 0, firstLine: 0, resolved: false })),
  };
}

export function remainingFiles(state: MergeState): ConflictFile[] {
  return state.files.filter((f) => !f.resolved);
}

// Worth showing: files left to resolve, or a merge whose files are all
// resolved and only needs committing.
export function needsResolving(state: MergeState): boolean {
  return remainingFiles(state).length > 0 || (state.merging && state.files.length > 0);
}

export function progressLabel(state: MergeState): string {
  const total = state.files.length;
  const done = total - remainingFiles(state).length;
  return i18n.t("git:mergeProgress", { count: total, done });
}

export function fileStateLabel(file: ConflictFile, side?: ConflictSide, legacy = false): string {
  if (legacy) return "";
  if (file.resolved) return side ? i18n.t("git:mergeResolvedUsed", { side: i18n.t("git:mergeSide" + (side === "ours" ? "Ours" : "Theirs")) }) : i18n.t("git:mergeResolved");
  if (file.conflicts === 0) return i18n.t("git:mergeNoMarkers");
  return i18n.t("git:mergeConflictCount", { count: file.conflicts });
}

export function mergeTitle(state: MergeState, target: string): string {
  if (state.source && target) return i18n.t("git:mergeTitleInto", { source: state.source, target });
  if (state.source) return i18n.t("git:mergeTitleFrom", { source: state.source });
  return i18n.t("git:mergeConflictsTitle");
}
