import { useCoreText } from "../i18n";
import { ClockIcon, PlusIcon } from "./icons";
import { EmptyState } from "./ui/EmptyState";

const BUTTON =
  "mt-4 flex items-center gap-1.5 rounded-lg bg-[var(--text-primary)] px-3.5 py-2 text-[13px] font-medium text-[var(--bg-primary)] shadow-sm transition hover:opacity-90";

// What the automations list shows while it has no rows: why it couldn't load,
// that it's loading, or how to make the first one.
export function AutomationsPlaceholder({
  error,
  loading,
  scoped,
  onRetry,
  onNewJob,
}: {
  error: string | null;
  loading: boolean;
  // A project's own tab rather than the app-wide page.
  scoped: boolean;
  onRetry: () => void;
  onNewJob: () => void;
}) {
  const tr = useCoreText();
  if (error) {
    return (
      <EmptyState title={tr("workflow:couldnTLoadAutomations")} body={error}>
        <button type="button" onClick={onRetry} className={BUTTON}>
          {tr("workflow:tryAgain")}
        </button>
      </EmptyState>
    );
  }
  if (loading) {
    return <p className="py-8 text-center text-[12px] text-[var(--text-muted)]">{tr("workflow:loading")}</p>;
  }
  return (
    <EmptyState
      icon={<ClockIcon />}
      title={tr("workflow:nothingScheduledYet")}
      body={
        scoped
          ? tr("workflow:createAnAutomationToRunAnAi")
          : tr("workflow:createAnAutomationToRunAnAiAlt")
      }
    >
      <button type="button" onClick={onNewJob} className={BUTTON}>
        <PlusIcon />
        {tr("workflow:newAutomation")}
      </button>
    </EmptyState>
  );
}
