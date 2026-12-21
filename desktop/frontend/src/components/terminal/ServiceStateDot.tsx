import { i18n, useCoreText } from "../../i18n";
import { serviceCrashed, serviceExitText } from "../../serviceExit";
import type { ServiceReadiness, ServiceRestarting } from "../../types";
import { StateGlyph } from "../StateGlyph";

// Running, crashed or stopped, for a service's column header. A service held
// back for its dependencies hasn't started, so it reads as not running.
export function ServiceStateDot({
  exited,
  exitCode,
  readiness,
  restarting,
}: {
  exited?: boolean;
  exitCode?: number | null;
  readiness?: ServiceReadiness;
  restarting?: ServiceRestarting;
}) {
  const tr = useCoreText();
  const exitLabel = i18n.language === "en" ? serviceExitText({ exitCode })
    : exitCode == null ? tr("services:stopped")
    : exitCode === 0 ? tr("services:exited") : tr("services:exitStatus", { code: exitCode });
  if (readiness === "waiting") return <StateGlyph state="stopped" size="sm" title={tr("services:waitingToStart")} />;
  if (!exited) return <StateGlyph state="running" size="sm" />;
  if (restarting) {
    return <StateGlyph state="starting" size="sm" title={tr("services:crashRetry", { exitLabel })} />;
  }
  const crashed = serviceCrashed({ exited: true, exitCode });
  return (
    <StateGlyph
      state={crashed ? "crashed" : "stopped"}
      size="sm"
      title={`${crashed ? tr("services:crashed") : tr("services:stopped")}: ${exitLabel}`}
    />
  );
}
