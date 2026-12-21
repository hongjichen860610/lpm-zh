import { useCoreText } from "../../i18n";
import { ROWS } from "../../settings-registry";
import { AI_CLI_OPTIONS, aiEffectiveEffort, aiEfforts, aiModelLabel, aiSupportsFast } from "../../types";
import { SettingsRow } from "../SettingsRow";
import { useAppStore } from "../../store/app";
import { BTN_SECONDARY } from "../ui/buttons";
import { revealSettingsRow } from "./revealSettingsRow";
import { useSettingsTarget } from "./settingsTarget";
import { useAIModelPick } from "./useAIModelPick";

// Settings › Git › Written by AI: which agent and model write here. They're
// chosen in Settings › Agents, since prompt improvement uses them too.
export function AIModelSummaryRow() {
  const tr = useCoreText();
  const { settings } = useSettingsTarget();
  const { cli, model } = useAIModelPick();
  const setSettingsTab = useAppStore((s) => s.setSettingsTab);
  const option = AI_CLI_OPTIONS.find((o) => o.value === cli);
  const efforts = aiEfforts(cli, model);
  const effort = efforts.find((e) => e.value === aiEffectiveEffort(cli, model, settings.aiEffort ?? ""));

  const parts = [option?.label ?? cli];
  if (option?.models) parts.push(model ? aiModelLabel(cli, model) : tr("advanced:defaultModel"));
  if (efforts.length > 0) parts.push(effort?.value ? tr("advanced:effortEffort", { effort: effort.label }) : tr("advanced:defaultEffort"));
  if (aiSupportsFast(cli, model) && settings.aiFast) parts.push(tr("advanced:fastMode"));

  return (
    <SettingsRow label={ROWS["git.aiModel"].label} description={parts.join(" · ")}>
      <button
        type="button"
        onClick={() => {
          setSettingsTab("agents");
          revealSettingsRow("git.aiModel");
        }}
        className={BTN_SECONDARY}
      >
        {tr("advanced:changeIn")} {tr("settings:tabs.agents")}
      </button>
    </SettingsRow>
  );
}
