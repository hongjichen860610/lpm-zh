import { useCoreText } from "../../i18n";
import { Clock } from "lucide-react";
import type { ReactNode } from "react";
import { MACHINE } from "../../i18n/machineLabels";
import { rowProps } from "../../settings-registry";
import { useSettingsStore } from "../../store/settings";
import { useUpdateCheck } from "../../store/updateCheck";
import { useUpdateInstallState } from "../../store/updateInstall";
import { SettingsRow } from "../SettingsRow";
import { Toggle } from "../ui/Toggle";

// Settings › General › Updates: this machine installs its own updates while nobody
// is using it. Off unless chosen, since the install restarts lpm.
export function IdleUpdateRow() {
  const tr = useCoreText();
  const enabled = useSettingsStore((s) => s.installUpdatesWhenIdle ?? false);
  const update = useSettingsStore((s) => s.update);
  const info = useUpdateCheck((s) => s.info);
  const waitingForAgents = useUpdateInstallState((s) => s.scheduled !== null || s.active);

  let next: ReactNode = null;
  if (enabled && info?.updateAvail && !waitingForAgents) {
    next = (
      <p className="mt-0.5 flex items-center gap-1 text-[11px] text-[var(--accent-green-text)]">
        <Clock size={11} className="shrink-0" />
        {info.latestVersion} {tr("advanced:installsTheNextTimeYouReAway")}
      </p>
    );
  } else if (enabled && info && !info.updateAvail) {
    next = <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">{tr("advanced:looksForANewVersionEveryHour")}</p>;
  }

  return (
    <SettingsRow
      {...rowProps("general.idleUpdates")}
      below={next}
      details={
        <>
          <p>{tr("advanced:lpmLooksForANewVersionEvery")}</p>
          <ul className="list-disc space-y-0.5 pl-4">
            <li>{tr("advanced:nobodyHasUsed")} {MACHINE.thisMachine} {tr("advanced:for10Minutes")}</li>
            <li>{tr("advanced:noAgentIsWorkingOrWaitingFor")}</li>
            <li>{tr("advanced:noActionIsRunning")}</li>
            <li>{tr("advanced:everyTerminalIsBackAtItsPrompt")}</li>
          </ul>
          <p>{tr("advanced:installingRestartsLpmAgentsReopenInTheir")}</p>
        </>
      }
    >
      <Toggle
        aria-label={tr("advanced:installUpdatesAutomatically")}
        enabled={enabled}
        onChange={(v) => void update({ installUpdatesWhenIdle: v || undefined })}
      />
    </SettingsRow>
  );
}
