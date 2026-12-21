import { i18n, useCoreText } from "../../i18n";
import { PlayIcon, RefreshIcon, StopIcon } from "../icons";
import { useNow } from "../../hooks/useNow";
import { serviceCrashed, serviceExitText } from "../../serviceExit";
import { restartingText, type ServiceRestartState } from "../../serviceRestart";
import { useAppStore } from "../../store/app";
import { useServiceLogs } from "../../store/serviceLogs";
import { FixWithAgentButton } from "../FixWithAgentButton";
import { paneSessionText } from "../Pane";
import { serviceCrashPrompt } from "./serviceErrorPrompt";

interface ServiceExitBarProps extends ServiceRestartState {
  projectName: string;
  name: string;
  cmd?: string;
  sessionKey: string;
  exitCode: number | null;
  visible: boolean;
  onRestart: () => void;
}

const BAR_BUTTON =
  "flex shrink-0 items-center gap-1.5 rounded-md px-2 py-0.5 text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)]";

const TONE = {
  restarting: { dot: "bg-[var(--accent-amber)]", text: "text-[var(--accent-amber-text)]" },
  crashed: { dot: "bg-[var(--accent-red)]", text: "text-[var(--accent-red-text)]" },
  ended: { dot: "bg-[var(--text-muted)]", text: "text-[var(--text-secondary)]" },
};

// Under a service whose command has ended. The pane alone can't tell a crash
// from a server that is just quiet, so this says which, runs it again, and
// after a crash shows what it logged or hands that to an agent. While lpm is
// bringing it back, it counts down to the next try.
export function ServiceExitBar({
  projectName,
  name,
  cmd,
  sessionKey,
  exitCode,
  restarting,
  gaveUpAfter,
  visible,
  onRestart,
}: ServiceExitBarProps) {
  const tr = useCoreText();
  const exitLabel = i18n.language === "en" ? serviceExitText({ exitCode })
    : exitCode == null ? tr("services:stopped")
    : exitCode === 0 ? tr("services:exited") : tr("services:exitStatus", { code: exitCode });
  const crashed = serviceCrashed({ exited: true, exitCode });
  const errors = useServiceLogs((s) => s.counts[sessionKey]?.errors ?? 0);
  const filtered = useServiceLogs((s) => s.filter[sessionKey] === "error");
  const setFilter = useServiceLogs((s) => s.setFilter);
  const stopRestarting = useAppStore((s) => s.stopRestartingService);
  const now = useNow(visible && !!restarting, 1000);
  const left = restarting ? Math.min(restarting.wait, Math.ceil((restarting.at - now) / 1000)) : 0;
  const tone = TONE[restarting ? "restarting" : crashed ? "crashed" : "ended"];
  return (
    <div
      role="status"
      className="flex shrink-0 items-center gap-2 border-t border-[var(--border)] bg-[var(--bg-secondary)] px-3 py-1.5 text-[12px]"
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${tone.dot}`} />
      <span className={`min-w-0 flex-1 truncate ${tone.text}`}>
        <span className="font-mono">{name}</span> {exitLabel}
        {restarting && <span aria-live="off">. {i18n.language === "en" ? restartingText(restarting, now) : tr("services:retrying", {
          when: left > 0 ? tr("services:retryDelay", { seconds: left }) : "",
          attempt: restarting.try, total: restarting.of,
        })}</span>}
        {gaveUpAfter && tr("services:gaveUp", { gaveUpAfter })}
      </span>
      {crashed && errors > 0 && !filtered && (
        <button type="button" onClick={() => setFilter(sessionKey, "error")} className={BAR_BUTTON}>
          {tr("services:showErrors")}
          <span className="tabular-nums text-[var(--accent-red-text)]">{errors > 99 ? "99+" : errors}</span>
        </button>
      )}
      {crashed && (
        <FixWithAgentButton
          projectName={projectName}
          prompt={() => serviceCrashPrompt(name, cmd, exitCode, paneSessionText(sessionKey))}
          description={tr("services:exitTab", { name })}
          side="top"
          className={BAR_BUTTON}
        />
      )}
      {restarting && (
        <button type="button" onClick={() => void stopRestarting(projectName, name)} className={BAR_BUTTON}>
          <StopIcon />
          {tr("services:stopTrying")}
        </button>
      )}
      <button type="button" onClick={onRestart} className={BAR_BUTTON}>
        {restarting ? <PlayIcon /> : <RefreshIcon />}
        {restarting ? tr("services:startNow") : tr("services:restart")}
      </button>
    </div>
  );
}
