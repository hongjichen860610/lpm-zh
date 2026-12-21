import { i18n, useCoreText } from "../../i18n";
import { autoPullExceptions, normalizeAutoPullMode, type AutoPullMode } from "../../autoPull";
import { autoPullSoon } from "../../autoPullRun";
import { useAppStore } from "../../store/app";
import { rowProps } from "../../settings-registry";
import { isOnMachine } from "../../settingsMachine";
import { displayNameForProjectName } from "../ProjectNameDisplay";
import { SettingsRow } from "../SettingsRow";
import { useSettingsTarget } from "./settingsTarget";
import { SegmentedControl } from "../ui/SegmentedControl";

const OPTIONS: { value: AutoPullMode; label: string; tooltip: string }[] = [
  { value: "off", label: "git:off", tooltip: "git:neverPull" },
  { value: "chosen", label: "git:picked", tooltip: "git:pickedHelp" },
  { value: "all", label: "git:allProjects", tooltip: "git:allHelp" },
];

function exceptionsLine(mode: AutoPullMode, on: string[], off: string[]): string {
  if (mode === "chosen") {
    return on.length > 0 ? i18n.t("git:onFor", { names: on.join(", ") }) : i18n.t("git:pickHint");
  }
  return off.length > 0 ? i18n.t("git:offFor", { names: off.join(", ") }) : "";
}

// Settings › Git, under Check for new commits: which projects fast-forward on
// their own after each check, and which of the machine's projects or copies
// differ from that.
export function AutoPullSettingsRow() {
  const tr = useCoreText();
  const { machine, settings, update } = useSettingsTarget();
  const mode = normalizeAutoPullMode(settings.autoPull);
  const projects = useAppStore((s) => s.projects);

  const own = projects.filter((p) => isOnMachine(p.name, machine) && !p.isRemote && !p.configError);
  const names = (list: string[]) => list.map((name) => displayNameForProjectName(name, projects));
  const exceptions = autoPullExceptions(own, mode);
  const line = mode !== "off" ? exceptionsLine(mode, names(exceptions.on), names(exceptions.off)) : "";

  // A connected machine runs its own pulls, on its own schedule.
  const choose = (next: AutoPullMode) => {
    void update({ autoPull: next });
    if (next !== "off" && machine.kind === "local") autoPullSoon();
  };

  return (
    <SettingsRow
      {...rowProps("general.autoPull")}
      nested
      below={line ? <p className="mt-1 truncate text-[11px] text-[var(--text-secondary)]" title={line}>{line}</p> : undefined}
      details={
        <>
          <p>{tr("git:autoHelp")}</p>
          <p>{tr("git:waitAgent")}</p>
          <p>{tr("git:setPull")}</p>
        </>
      }
    >
      <SegmentedControl value={mode} onChange={choose} ariaLabel={tr("git:autoPull")} options={OPTIONS.map((o) => ({ ...o, label: tr(o.label), tooltip: tr(o.tooltip) }))} />
    </SettingsRow>
  );
}
