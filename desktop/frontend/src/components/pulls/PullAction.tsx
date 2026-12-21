import { useCoreText } from "../../i18n";
import { useRef, useState } from "react";
import { ArrowRight, ChevronDown, LoaderCircle } from "lucide-react";
import { chatAboutPull } from "../../pullChat";
import type { ProjectPull } from "../../pulls";
import { isCopyWay, type PullWay } from "../../pullWays";
import { useAppStore } from "../../store/app";
import { usePulls } from "../../store/pulls";
import { PullWaysMenu } from "./PullWaysMenu";

interface PullActionProps {
  pull: ProjectPull;
  projectName: string;
  canCheckOut: boolean;
  onRead: (pull: ProjectPull) => void;
}

const FRAME =
  "inline-flex shrink-0 items-stretch overflow-hidden whitespace-nowrap rounded-md border border-[var(--border)] text-xs font-medium text-[var(--text-primary)]";
const SEGMENT =
  "inline-flex items-center transition-colors hover:bg-[var(--bg-active)] focus-visible:bg-[var(--bg-active)] focus-visible:outline-none";

/** A pull request's split button: it does again what was last done with one, or
 *  opens the project that has its branch, and the arrow lists the other ways. */
export function PullAction({ pull, projectName, canCheckOut, onRead }: PullActionProps) {
  const tr = useCoreText();
  const checkout = usePulls((s) => s.projects[projectName]?.checkouts[pull.number]);
  const lastWay = usePulls((s) => s.way);
  const { setWay, setNote, checkOut } = usePulls.getState();
  const [menuOpen, setMenuOpen] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  // A copy removed since the list was read no longer has it.
  const holder = useAppStore((s) =>
    pull.checkedOutIn && s.projects.some((p) => p.name === pull.checkedOutIn) ? pull.checkedOutIn : null,
  );

  if (checkout?.state === "busy") {
    return (
      <span role="status" className={`${FRAME} items-center gap-1.5 px-2.5 py-1 text-[var(--text-secondary)]!`}>
        <LoaderCircle size={12} className="animate-spin text-[var(--accent-amber)]" />
        {checkout.way === "duplicate" ? tr("git:duplicating") : tr("git:checkingOut")}
      </span>
    );
  }

  const here = holder === projectName;
  const elsewhere = here ? null : holder;
  const canCopy = canCheckOut && !holder;
  const failed = canCopy && checkout?.state === "failed" ? checkout.way : null;
  const way = failed ?? (isCopyWay(lastWay) && !canCopy ? "ask" : lastWay);

  const run = (picked: PullWay) => {
    setMenuOpen(false);
    setWay(picked);
    if (isCopyWay(picked)) return void checkOut(projectName, pull, picked);
    let did = "";
    if (picked === "read") {
      onRead(pull);
      did = tr("git:openedChanges");
    } else if (chatAboutPull(projectName, picked, pull)) {
      did = picked === "ask" ? tr("git:openedChat", { number: pull.number }) : tr("git:reviewing", { number: pull.number });
    }
    setNote(projectName, pull.number, did && tr("git:inTab", { action: did }));
  };
  const openHolder = () => {
    setMenuOpen(false);
    if (elsewhere) useAppStore.getState().selectProject(elsewhere);
  };

  return (
    <>
      {here && <span className="shrink-0 whitespace-nowrap text-[12px] text-[var(--text-muted)]">{tr("git:alreadyHere")}</span>}
      <div ref={frameRef} className={FRAME}>
        {elsewhere ? (
          <button
            type="button"
            onClick={openHolder}
            aria-label={tr("git:openNumber", { number: pull.number })}
            className={`${SEGMENT} gap-1.5 px-2.5 py-1 text-[var(--accent-blue-text)]`}
          >
            {tr("git:open")}
            <ArrowRight size={12} />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => run(way)}
            aria-label={tr("git:pullWay", { retry: failed ? tr("git:retryPrefix") : "", way: tr("git:pullWayLabel." + way), number: pull.number })}
            className={`${SEGMENT} px-2.5 py-1`}
          >
            {failed ? tr("git:tryAgain") : tr("git:pullWayLabel." + way)}
          </button>
        )}
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={tr("git:moreWays", { number: pull.number })}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          className={`${SEGMENT} border-l border-[var(--border)] px-1.5 ${menuOpen ? "bg-[var(--bg-active)]" : ""}`}
        >
          <ChevronDown size={12} />
        </button>
      </div>
      {menuOpen && frameRef.current && (
        <PullWaysMenu
          anchor={frameRef.current}
          pull={pull}
          projectName={projectName}
          canCopy={canCopy}
          holder={elsewhere}
          onPick={run}
          onOpenHolder={openHolder}
          onClose={() => setMenuOpen(false)}
        />
      )}
    </>
  );
}
