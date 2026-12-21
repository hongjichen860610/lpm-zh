import { useCoreText } from "../../i18n";
import { SettingsSection } from "../SettingsSection";
import { ConsentRow } from "./ConsentRow";
import { useRowReach, useSettingsTarget } from "./settingsTarget";

export function PrivacySection() {
  const tr = useCoreText();
  const { commands } = useSettingsTarget();
  const shows = useRowReach();
  const crashReports = shows("general.crashReports");
  const dailyPing = shows("general.dailyPing");
  if (!crashReports && !dailyPing) return null;

  const CRASH_REPORT_DETAILS = (
    <>
      <p>{tr("services:privacy1")}</p>
      <ul className="list-disc space-y-0.5 pl-4">
        <li>{tr("services:privacy2")}</li>
        <li>{tr("services:privacy3")}</li>
        <li>{tr("services:privacy4")}</li>
      </ul>
      <p>
        {tr("services:privacy5")}
      </p>
      <p>
        {tr("services:privacy6")}
      </p>
    </>
  );

  const DAILY_PING_DETAILS = (
    <>
      <p>{tr("services:privacy7")}</p>
      <ul className="list-disc space-y-0.5 pl-4">
        <li>{tr("services:privacy8")}</li>
        <li>{tr("services:privacy9")}</li>
        <li>{tr("services:privacy10")}</li>
        <li>{tr("services:privacy11")}</li>
      </ul>
      <p>
        {tr("services:privacy12")}
      </p>
      <p>
        {tr("services:privacy13")}
      </p>
    </>
  );

  return (
    <SettingsSection title={tr("settings:privacy")}>
      {crashReports && (
        <ConsentRow
          id="general.crashReports"
          setting="crashReports"
          check={commands.crashReportsAvailable}
          unavailable={tr("settings:noReports")}
          details={CRASH_REPORT_DETAILS}
        />
      )}
      {dailyPing && (
        <ConsentRow
          id="general.dailyPing"
          setting="dailyPing"
          check={commands.dailyPingAvailable}
          unavailable={tr("settings:noPing")}
          details={DAILY_PING_DETAILS}
        />
      )}
    </SettingsSection>
  );
}
