import { useCoreText } from "../i18n";
import type { CSSProperties } from "react";
import { LayoutGrid } from "lucide-react";
import { toggleBoard } from "../boardChat";
import { chordLabel } from "../keys";
import { useAppStore } from "../store/app";
import { BOARD_CHORD } from "./board/useBoardKeys";
import { Kbd } from "./ui/Kbd";
import { Tooltip } from "./ui/Tooltip";

/** Beside the sidebar's own toggle: every agent at work as cards, or back. */
export function BoardToggleButton() {
  const on = useAppStore((s) => s.view === "board");
  const tr = useCoreText();
  return (
    <Tooltip
      side="bottom"
      delay={500}
      content={
        <span className="flex items-center gap-2">
          {on ? tr("interface:closeBoard") : tr("interface:boardCards")}
          <Kbd>{chordLabel(BOARD_CHORD)}</Kbd>
        </span>
      }
    >
      <button
        type="button"
        onClick={toggleBoard}
        style={{ "--app-draggable": "no-drag" } as CSSProperties}
        aria-pressed={on}
        aria-label={on ? tr("interface:closeBoard") : tr("interface:showBoard")}
        className={`flex h-5 w-5 items-center justify-center rounded transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] ${
          on ? "bg-[var(--bg-active)] text-[var(--text-primary)]" : "text-[var(--text-muted)]"
        }`}
      >
        <LayoutGrid size={13} strokeWidth={1.8} />
      </button>
    </Tooltip>
  );
}
