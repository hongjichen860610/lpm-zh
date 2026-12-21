import { useSettingsText } from "../../i18n";
import { LanguageRow } from "./LanguageRow";
import { Monitor, Moon, Sun } from "lucide-react";
import { rowProps } from "../../settings-registry";
import { SettingsRow } from "../SettingsRow";
import { SettingsSection } from "../SettingsSection";
import { Toggle } from "../ui/Toggle";
import { BTN_SECONDARY_SM } from "../ui/buttons";
import { openRowLayoutDialog } from "../../store/rowLayoutDialog";
import { AboutSection } from "./AboutSection";
import { DefaultDirectoryRow } from "./DefaultDirectoryRow";
import { InterfaceSizeRow } from "./InterfaceSizeRow";
import { KeepAwakeSection } from "./KeepAwakeSection";
import { OpenAtLoginSection } from "./OpenAtLoginSection";
import { PeerAboutSection } from "./PeerAboutSection";
import { PrivacySection } from "./PrivacySection";
import { SegmentButton } from "./SegmentButton";
import { useRowReach, useSettingsTarget } from "./settingsTarget";

const THEMES = [
  { theme: "light", label: "light", Icon: Sun },
  { theme: "dark", label: "dark", Icon: Moon },
  { theme: "system", label: "auto", Icon: Monitor },
] as const;

export function GeneralPane() {
  const { machine, settings, update } = useSettingsTarget();
  const t = useSettingsText();
  const shows = useRowReach();

  return (
    <>
      {shows("general.theme") && (
        <SettingsSection title={t("appearance")}>
          {shows("general.language") && <LanguageRow />}
          <SettingsRow {...rowProps("general.theme")} label={t("theme")} description={t("themeHint")}>
            <div className="flex rounded-lg border border-[var(--border)] bg-[var(--bg-primary)] p-0.5">
              {THEMES.map(({ theme, label, Icon }) => (
                <SegmentButton
                  key={theme}
                  label={t(label)}
                  icon={<Icon size={12} strokeWidth={2} />}
                  active={settings.theme === theme}
                  onClick={() => void update({ theme })}
                />
              ))}
            </div>
          </SettingsRow>
          {shows("general.interfaceSize") && <InterfaceSizeRow />}
        </SettingsSection>
      )}

      <OpenAtLoginSection />

      <SettingsSection title={t("projects")}>
        {shows("general.doubleClick") && (
          <SettingsRow {...rowProps("general.doubleClick")}>
            <Toggle
              aria-label={t("double")}
              enabled={settings.doubleClickToToggle}
              onChange={(v) => void update({ doubleClickToToggle: v })}
            />
          </SettingsRow>
        )}
        {machine.kind === "local" && shows("general.sidebarRows") && (
          <SettingsRow {...rowProps("general.sidebarRows")}>
            <button type="button" className={BTN_SECONDARY_SM} onClick={openRowLayoutDialog}>
              {t("customize")}
            </button>
          </SettingsRow>
        )}
        <DefaultDirectoryRow />
      </SettingsSection>

      <KeepAwakeSection />

      <PrivacySection />

      {machine.kind === "local" ? <AboutSection /> : <PeerAboutSection version={machine.version} />}
    </>
  );
}
