import { useCoreText } from "../../i18n";
import { GitCompare } from "lucide-react";
import { count } from "../../count";
import { filesTotal, type ChangedFile } from "../../conversation/rows";
import { LineCounts } from "../LineCounts";
import { ConversationChangedFile } from "./ConversationChangedFile";
import { LINK_BUTTON, PILL_BUTTON, SURFACE, useConversationScope } from "./conversationScope";
import { useKept } from "./useKept";

const FOLD_FILES = 5;

// The files a turn changed, each opening what changed in it under its row, the
// first few shown until the reader asks for all, with Review changes for the lot.
export function ConversationChangedFiles({ id, files }: { id: string; files: ChangedFile[] }) {
  const tr = useCoreText();
  const { reviewChanges } = useConversationScope();
  const [all, setAll] = useKept(id);
  const shown = all ? files : files.slice(0, FOLD_FILES);
  return (
    <div className={`overflow-hidden rounded-xl ${SURFACE}`}>
      <div className="flex h-9 items-center gap-2 px-3 text-[13px] font-semibold text-[var(--text-primary)]">
        {tr("terminal:changedFiles", { count: files.length })}
        <LineCounts
          added={filesTotal(files, "added")}
          removed={filesTotal(files, "removed")}
          className="ml-auto font-mono text-xs font-semibold"
        />
      </div>
      {shown.map((file) => (
        <ConversationChangedFile key={file.path} id={id} file={file} />
      ))}
      <div className="flex items-center gap-3 border-t border-[var(--border)] px-3 py-2">
        <button type="button" onClick={reviewChanges} className={PILL_BUTTON}>
          <GitCompare size={13} aria-hidden="true" />
          {tr("terminal:reviewChanges")}
        </button>
        {files.length > FOLD_FILES && (
          <button type="button" onClick={() => setAll(!all)} className={LINK_BUTTON}>
            {all ? tr("terminal:convShowLess") : tr("terminal:convFiles", { length: files.length })}
          </button>
        )}
      </div>
    </div>
  );
}
