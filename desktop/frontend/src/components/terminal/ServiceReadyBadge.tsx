import { i18n, useCoreText } from "../../i18n";
import { readyLabel, type ServiceReadyState } from "../../serviceReadyState";

const TONE = {
  waiting: "text-[var(--text-muted)]",
  starting: "text-[var(--accent-amber)]",
  notReady: "text-[var(--accent-red)]",
} as const;

// "Waiting for api", "Starting" or "Not ready" on a service's tab while its
// ready checks hold it; nothing once it is ready.
export function ServiceReadyBadge(state: ServiceReadyState) {
  const tr = useCoreText();
  const label = readyLabel(state);
  if (!label || !state.readiness) return null;
  if (i18n.language === "zh-CN") {
    const deps = state.waitingFor ?? [];
    if (state.readiness === "waiting") {
      label.text = deps.length === 1 ? tr("services:waitNamed", { name: deps[0] }) : tr("services:waiting");
      label.title = deps.length ? tr("services:waitDeps", { list: deps.join("、") }) : tr("services:waitingDeps");
    } else if (state.readiness === "starting") {
      label.text = tr("services:starting");
      label.title = tr("services:checkingReady");
    } else {
      label.text = tr("services:notReady");
      label.title = tr("services:notReadyHint", { reason: state.readyError ?? tr("services:reason") });
    }
  }
  return (
    <span
      title={label.title}
      className={`inline-flex shrink-0 items-center gap-1 text-[10px] font-medium ${TONE[state.readiness]}`}
    >
      {state.readiness === "starting" && (
        <span aria-hidden className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" />
      )}
      {label.text}
    </span>
  );
}
