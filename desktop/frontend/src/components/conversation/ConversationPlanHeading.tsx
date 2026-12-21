import { useCoreText } from "../../i18n";
import { ListChecks } from "lucide-react";
import { FAINT_FILL } from "./conversationScope";

export function ConversationPlanHeading({ done, total }: { done: number; total: number }) {
  const tr = useCoreText();
  return (
    <>
      <ListChecks size={14} aria-hidden="true" className="shrink-0 text-[var(--text-secondary)]" />
      <span className="font-semibold text-[var(--text-primary)]">{tr("terminal:plan")}</span>
      <span className="min-w-0 flex-1 truncate tabular-nums text-[var(--text-muted)]">
        {tr("terminal:planDone", { done, total })}
      </span>
      <span
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        className={`h-[5px] w-[60px] shrink-0 overflow-hidden rounded-full ${FAINT_FILL}`}
      >
        <span className="block h-full rounded-full bg-[var(--accent-green)]" style={{ width: `${(done / total) * 100}%` }} />
      </span>
    </>
  );
}
