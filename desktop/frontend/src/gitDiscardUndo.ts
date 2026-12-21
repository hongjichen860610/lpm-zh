import { i18n } from "./i18n";
import { GitRestoreDiscarded } from "../bridge/commands";
import { toast } from "./notifications/toast";

const UNDO_TOAST_MS = 10_000;

/** A discarded copy as git_discarded lists it. */
export interface DiscardedCopy {
  id: string;
  at: number;
  files: string[];
}

export async function restoreDiscarded(cwd: string, id: string, onRestored?: () => void): Promise<boolean> {
  try {
    await GitRestoreDiscarded(cwd, id);
    toast.success(i18n.t("git:restored"));
    return true;
  } catch (err: unknown) {
    toast.error(i18n.t("git:restoreError", { error: String(err) }));
    return false;
  } finally {
    onRestored?.();
  }
}

/** The success toast after a discard, with Undo when a copy was kept. */
export function announceDiscard(cwd: string, id: unknown, title: string, onRestored?: () => void): void {
  if (typeof id !== "string" || !id) {
    toast.success(title);
    return;
  }
  toast.success(title, {
    duration: UNDO_TOAST_MS,
    action: { label: i18n.t("git:undo"), onClick: () => void restoreDiscarded(cwd, id, onRestored) },
  });
}
