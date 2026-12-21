import { useCoreText } from "../../i18n";
import { rowProps } from "../../settings-registry";
import type { View } from "../../store/app";
import { SettingsRow } from "../SettingsRow";
import { SettingsSection } from "../SettingsSection";
import { BTN_SECONDARY } from "../ui/buttons";
import { Toggle } from "../ui/Toggle";
import { AIModelSummaryRow } from "./AIModelSummaryRow";
import { AILimitRows } from "./AILimitRows";
import { useRowReach, useSettingsTarget } from "./settingsTarget";

export function GitAISection({ onNavigate }: { onNavigate: (view: View) => void }) {
  const tr = useCoreText();
  const { settings, update } = useSettingsTarget();
  const shows = useRowReach();

  return (
    <SettingsSection title={tr("git:writtenAI")}>
      {shows("git.aiModel") && <AIModelSummaryRow />}
      {shows("git.autoCommitMessage") && (
        <SettingsRow {...rowProps("git.autoCommitMessage")}>
          <Toggle
            aria-label={tr("git:writeMessage")}
            enabled={settings.autoGenerateCommitMessage ?? false}
            onChange={(v) => void update({ autoGenerateCommitMessage: v })}
          />
        </SettingsRow>
      )}
      {shows("git.autoPrDescription") && (
        <SettingsRow {...rowProps("git.autoPrDescription")}>
          <Toggle
            aria-label={tr("git:writePR")}
            enabled={settings.autoGeneratePRDescription ?? false}
            onChange={(v) => void update({ autoGeneratePRDescription: v })}
          />
        </SettingsRow>
      )}
      <AILimitRows />
      {shows("ai.commitInstructions") && (
        <SettingsRow {...rowProps("ai.commitInstructions")}>
          <button onClick={() => onNavigate("commit-instructions")} className={BTN_SECONDARY}>
            {tr("git:edit")}
          </button>
        </SettingsRow>
      )}
      {shows("ai.prInstructions") && (
        <SettingsRow {...rowProps("ai.prInstructions")}>
          <button onClick={() => onNavigate("pr-instructions")} className={BTN_SECONDARY}>
            {tr("git:edit")}
          </button>
        </SettingsRow>
      )}
      {shows("ai.branchInstructions") && (
        <SettingsRow {...rowProps("ai.branchInstructions")}>
          <button onClick={() => onNavigate("branch-instructions")} className={BTN_SECONDARY}>
            {tr("git:edit")}
          </button>
        </SettingsRow>
      )}
    </SettingsSection>
  );
}
