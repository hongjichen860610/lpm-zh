import { useCoreText } from "../../i18n";
import { DEFAULT_QUIET_HOURS, type QuietHours } from "../../quietHours";
import { rowProps } from "../../settings-registry";
import { SettingsRow } from "../SettingsRow";
import { SettingsSection } from "../SettingsSection";
import { Toggle } from "../ui/Toggle";
import { TimeInput } from "./TimeInput";
import { useRowReach, useSettingsTarget } from "./settingsTarget";

export function QuietHoursSection() {
  const tr = useCoreText();
  const { settings, update } = useSettingsTarget();
  const shows = useRowReach();
  if (!shows("notifications.quietHours")) return null;

  const hours = settings.quietHours ?? DEFAULT_QUIET_HOURS;
  const change = (patch: Partial<QuietHours>) => void update({ quietHours: { ...hours, ...patch } });

  return (
    <SettingsSection title={tr("advanced:quietHours")}>
      <SettingsRow
        {...rowProps("notifications.quietHours")}
        details={
          <>
            <p>
              {tr("advanced:severalBecomeOneBannerThatSaysHow")}
            </p>
            <p>
              {tr("advanced:whatWaitsOnlyAFewMinutesFor")}
            </p>
            <p>{tr("advanced:toastsInLpmStillShowAndPhones")}</p>
          </>
        }
      >
        <Toggle aria-label={tr("advanced:quietHours")} enabled={hours.on} onChange={(on) => change({ on })} />
      </SettingsRow>
      {hours.on && (
        <SettingsRow
          nested
          label={tr("advanced:between")}
          description={hours.from === hours.to ? tr("advanced:pickTwoDifferentTimesOrNothingWaits") : undefined}
        >
          <span className="flex items-center gap-2">
            <TimeInput label={tr("advanced:quietFrom")} value={hours.from} onChange={(from) => change({ from })} />
            <span className="text-xs text-[var(--text-muted)]">{tr("advanced:and")}</span>
            <TimeInput label={tr("advanced:quietUntil")} value={hours.to} onChange={(to) => change({ to })} />
          </span>
        </SettingsRow>
      )}
    </SettingsSection>
  );
}
