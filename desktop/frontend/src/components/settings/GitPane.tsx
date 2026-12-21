import { useCoreText } from "../../i18n";
import { rowProps } from "../../settings-registry";
import type { View } from "../../store/app";
import { SettingsRow } from "../SettingsRow";
import { SettingsSection } from "../SettingsSection";
import { Toggle } from "../ui/Toggle";
import { AutoPullSettingsRow } from "./AutoPullSettingsRow";
import { GitAISection } from "./GitAISection";
import { GitCommandsSection } from "./GitCommandsSection";
import { useRowReach, useSettingsTarget } from "./settingsTarget";

export function GitPane({ onNavigate }: { onNavigate: (view: View) => void }) {
  const tr = useCoreText();
  const { settings, update } = useSettingsTarget();
  const shows = useRowReach();
  const checkOrigin = settings.checkOrigin ?? true;

  return (
    <>
      <SettingsSection title={tr("git:newCommits")}>
        {shows("general.checkOrigin") && (
          <SettingsRow {...rowProps("general.checkOrigin")}>
            <Toggle
              aria-label={tr("git:checkOrigin")}
              enabled={checkOrigin}
              onChange={(v) => void update({ checkOrigin: v })}
            />
          </SettingsRow>
        )}
        {checkOrigin && shows("general.autoPull") && <AutoPullSettingsRow />}
      </SettingsSection>

      <GitCommandsSection />

      <GitAISection onNavigate={onNavigate} />
    </>
  );
}
