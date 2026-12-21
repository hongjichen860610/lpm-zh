import { useCoreText } from "../../i18n";
import { RotateCcw } from "lucide-react";
import { Tooltip } from "../ui/Tooltip";

// Puts a changed shortcut back to the one lpm ships with.
export function ShortcutResetButton({ onClick }: { onClick: () => void }) {
  const tr = useCoreText();
  return (
    <Tooltip content={tr("workflow:backToTheDefault")}>
      <button
        type="button"
        onClick={onClick}
        aria-label={tr("workflow:resetToTheDefaultShortcut")}
        className="flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border)] text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-active)] hover:text-[var(--text-primary)]"
      >
        <RotateCcw size={13} />
      </button>
    </Tooltip>
  );
}
