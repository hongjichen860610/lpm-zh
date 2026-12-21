import { useCoreText } from "../../i18n";
import type { Ref } from "react";
import { Plus } from "lucide-react";
import { CARD_BUTTON_CLASS } from "./boardCardClass";

interface BoardNewTaskProps {
  open: boolean;
  onToggle: () => void;
  ref?: Ref<HTMLButtonElement>;
}

/** On Up next's heading: opens the box a new task is written in. */
export function BoardNewTask({ open, onToggle, ref }: BoardNewTaskProps) {
  const tr = useCoreText();
  return (
    <button
      ref={ref}
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-label={tr("workflow:newTask")}
      title={tr("workflow:writeATaskToRunNowOr")}
      className={`-my-0.5 flex h-5 shrink-0 items-center gap-0.5 px-1.5 text-[11px] text-[var(--text-secondary)] ${CARD_BUTTON_CLASS}`}
    >
      <Plus size={11} aria-hidden="true" />
      {tr("workflow:task")}
    </button>
  );
}
