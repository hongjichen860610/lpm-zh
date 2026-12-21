import { useCoreText } from "../../i18n";
import { TriangleAlert } from "lucide-react";
import { formatBytes } from "../../syncApi";
import type { Totals } from "./ignoredTree";

// Dependencies or build output in the choice: big, and usually better rebuilt.
export function IgnoredSyncHeavyNote({ totals }: { totals: Totals }) {
  const tr = useCoreText();
  if (!totals.heavy.length) return null;
  return (
    <div className="mx-6 mt-2.5 flex items-start gap-2.5 rounded-[10px] border border-[var(--accent-amber)]/30 bg-[var(--accent-amber)]/8 px-3 py-2.5 text-[12px] leading-snug text-[var(--accent-amber-text)]">
      <TriangleAlert size={15} className="mt-px shrink-0" />
      <span>
        {totals.heavy.join(", ")} {tr("interface:is")} {formatBytes(totals.heavyBytes)}{tr("interface:installingOrRebuildingOnEachComputerIs")}
      </span>
    </div>
  );
}
