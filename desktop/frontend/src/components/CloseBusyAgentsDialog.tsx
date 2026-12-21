import { i18n, useCoreText } from "../i18n";
import { busyPlaceState, busyTitle } from "../busyPlaceState";
import type { CloseQuestion } from "../closeGuard";
import { chordLabel } from "../keys";
import { busyTotal } from "../updateBusyAgents";
import { BusyAgentPlaceList } from "./BusyAgentPlaceList";
import { ConfirmDialog } from "./ui/ConfirmDialog";

interface CloseBusyAgentsDialogProps {
  question: CloseQuestion | null;
  onCancel: () => void;
  onCloseNow: () => void;
  onCloseWhenDone: () => void;
  onKeepOpen: () => void;
}

const CLOSING = {
  tab: "Closing this tab",
  others: "Closing the other tabs",
  pane: "Closing this pane",
};

export function CloseBusyAgentsDialog({
  question,
  onCancel,
  onCloseNow,
  onCloseWhenDone,
  onKeepOpen,
}: CloseBusyAgentsDialogProps) {
  const tr = useCoreText();
  const total = question ? busyTotal(question.agents) : 0;
  const waiting = question?.keepOpen !== undefined;
  return (
    <ConfirmDialog
      open={question !== null}
      title={i18n.language === "en" ? busyTitle(total) : tr("terminal:busy", { total })}
      secondaryLabel={tr("terminal:closeNow")}
      onSecondary={onCloseNow}
      confirmLabel={waiting ? tr("terminal:keepOpen") : tr("terminal:afterDone")}
      body={
        question && (
          <>
            {waiting && tr("terminal:closesWhenDone")}
            {i18n.language === "en" ? <>{CLOSING[question.what]} {waiting && "now "}{tr("interface:ends")} {total === 1 ? "it" : "them"} {tr("interface:midTask")}</> : tr("terminal:interruptWork", { action: tr("terminal:closing_" + question.what) })}
            <BusyAgentPlaceList places={question.agents} detail={busyPlaceState} />
            {question.what === "tab" && (
              <p className="mt-3 text-xs text-[var(--text-muted)]">
                {tr("terminal:closeAgain", { shortcut: chordLabel({ key: "w", meta: true }) })}
              </p>
            )}
          </>
        )
      }
      onCancel={onCancel}
      onConfirm={waiting ? onKeepOpen : onCloseWhenDone}
    />
  );
}
