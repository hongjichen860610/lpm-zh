import { useCoreText } from "../../i18n";
import type { ChromeImportRow } from "../../sites";
import { StatusChip } from "../ui/StatusChip";

// One login in the file Chrome exported, to tick for import.
export function ChromeImportRowItem({
  row,
  checked,
  onToggle,
  disabled,
}: {
  row: ChromeImportRow;
  checked: boolean;
  onToggle: () => void;
  disabled: boolean;
}) {
  const tr = useCoreText();
  return (
    <li className="border-t border-[var(--border)] first:border-t-0">
      <label className="flex cursor-pointer items-center gap-2.5 px-3 py-2 hover:bg-[var(--bg-hover)]">
        <input
          type="checkbox"
          className="accent-[var(--accent-blue)]"
          checked={checked}
          onChange={onToggle}
          disabled={disabled}
        />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-[12.5px] font-medium text-[var(--text-primary)]">
            {row.site}
          </span>
          <span className="truncate text-[11.5px] text-[var(--text-muted)]">
            {row.username || tr("connected:noUsername")}
          </span>
        </span>
        {row.saved && (
          <StatusChip tone="accent">{tr("connected:savedGetsTheNewPassword")}</StatusChip>
        )}
        {!row.saved && row.used && <StatusChip>{tr("connected:agentsHereUsedIt")}</StatusChip>}
      </label>
    </li>
  );
}
