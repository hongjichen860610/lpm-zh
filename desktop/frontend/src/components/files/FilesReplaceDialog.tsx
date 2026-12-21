import { useCoreText } from "../../i18n";
import { i18n } from "../../i18n";
import { count } from "../../count";
import { basename } from "../../path";
import { ConfirmDialog } from "../ui/ConfirmDialog";

interface FilesReplaceDialogProps {
  open: boolean;
  matches: number;
  files: number;
  replacement: string;
  // Files with unsaved edits, which stay as they are.
  unsaved: string[];
  // The search stopped early, so files it didn't list stay as they are.
  truncated: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function FilesReplaceDialog({
  open,
  matches,
  files,
  replacement,
  unsaved,
  truncated,
  onCancel,
  onConfirm,
}: FilesReplaceDialogProps) {
  const tr = useCoreText();
  const what = i18n.language === "zh-CN"
    ? tr("workspace:replaceSummary", { matches, files })
    : `${count(matches, "match", "matches")} in ${count(files, "file", "files")}`;
  return (
    <ConfirmDialog
      open={open}
      title={tr("workspace:replaceAll")}
      confirmLabel={replacement ? tr("workspace:replaceAll") : tr("workspace:deleteAll")}
      onCancel={onCancel}
      onConfirm={onConfirm}
      body={
        <span className="flex flex-col gap-2">
          <span>
            {replacement ? (
              <>
                {tr("workspace:replace")} {what} {tr("workspace:with")}{" "}
                <span className="font-mono text-[var(--text-primary)]">{replacement}</span>?
              </>
            ) : (
              <>{tr("workspace:delete")} {what}{tr("workspace:theReplacementIsEmpty")}</>
            )}
          </span>
          {unsaved.length === 1 && (
            <span>
              <span className="font-mono text-[var(--text-primary)]">{basename(unsaved[0])}</span> {tr("workspace:hasUnsavedEditsAndStaysAsIt")}
            </span>
          )}
          {unsaved.length > 1 && <span>{unsaved.length} {tr("workspace:filesHaveUnsavedEditsAndStayAs")}</span>}
          {truncated && <span>{tr("workspace:theSearchStoppedEarlySoOnlyThe")}</span>}
          <span>{tr("workspace:youCanUndoItRightAfter")}</span>
        </span>
      }
    />
  );
}
