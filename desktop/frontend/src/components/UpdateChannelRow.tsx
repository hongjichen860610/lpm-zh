import { useCoreText } from "../i18n";
import { openReleasePage, UPDATES_INSTALL_IN_APP } from "../releasePage";
import { rowProps } from "../settings-registry";
import type { UpdateChannel } from "../store/settings";
import { checkForUpdate, useUpdateCheck } from "../store/updateCheck";
import { useSettingsTarget } from "./settings/settingsTarget";
import { SettingsRow } from "./SettingsRow";
import { SegmentedControl } from "./ui/SegmentedControl";
import type { UpdateInstall } from "./useUpdateInstall";

const OPTIONS: { value: UpdateChannel; label: string; tooltip: string }[] = [
  { value: "stable", label: "Stable", tooltip: "Tested releases" },
  { value: "beta", label: "Beta", tooltip: "New versions first. They may be less stable" },
];

// Settings › General: which releases the machine's lpm updates to, and for this
// one the way back to the newest stable release from a Beta build. A connected
// machine's updates are offered on its sidebar header, so `update` is this one's.
export function UpdateChannelRow({ update }: { update?: UpdateInstall }) {
  const tr = useCoreText();
  const { settings, update: saveSettings } = useSettingsTarget();
  const channel = settings.updateChannel ?? "stable";
  const info = useUpdateCheck((s) => s.info);

  const choose = async (next: UpdateChannel) => {
    await saveSettings({ updateChannel: next === "beta" ? next : undefined });
    if (update) checkForUpdate().catch(() => {});
  };

  const rollback = update && channel === "stable" && info?.rollbackAvail && !update.active;
  const stable = info?.stableVersion ?? "";
  const below = rollback ? (
    <p className="mt-1 flex flex-wrap items-center gap-x-2 text-[11px] text-[var(--text-secondary)]">
      <span>
        {tr("services:betaNotice", { version: info.currentVersion, stable })}
      </span>
      <button
        onClick={UPDATES_INSTALL_IN_APP ? update?.rollback : () => openReleasePage(stable)}
        className="font-medium text-[var(--accent-green-text)] hover:underline"
      >
        {UPDATES_INSTALL_IN_APP ? tr("services:rollback", { stable }) : tr("services:downloadVersion", { stable })}
      </button>
    </p>
  ) : undefined;

  return (
    <SettingsRow
      {...rowProps("general.updateChannel")}
      below={below}
      details={
        <>
          <p>{tr("services:stableGetsAVersionOnceItHas")}</p>
          <p>{tr("services:toGoBackSwitchToStableLpm")}</p>
        </>
      }
    >
      <SegmentedControl value={channel} onChange={(next) => void choose(next)} ariaLabel={tr("services:updateChannel")} options={OPTIONS.map(({ value }) => ({
        value,
        label: tr(`settings:${value}`),
        tooltip: tr(`settings:${value}Hint`),
      }))} />
    </SettingsRow>
  );
}
