import { useCoreText } from "../../i18n";
import { rowProps } from "../../settings-registry";
import { AI_CLI_OPTIONS } from "../../types";
import { SettingsRow } from "../SettingsRow";
import { SettingsSelect } from "../SettingsSelect";
import { useMachineAICLIs } from "./useMachineAICLIs";
import { useRowReach, useSettingsTarget } from "./settingsTarget";

const AGENTS = AI_CLI_OPTIONS.filter((o) => o.value !== "claude");

// Settings › Git › Written by AI: what a run writing a commit message or other
// text does when its Claude account is out: offer the accounts with room, or
// switch by itself, and once every account is out, stop or use another agent.
export function AILimitRows() {
  const tr = useCoreText();
  const { settings, update, machine } = useSettingsTarget();
  const shows = useRowReach();
  const installed = useMachineAICLIs(machine);
  const fallback = settings.aiLimitFallback ?? "";
  const agents = AGENTS.filter((o) => installed?.[o.value] || o.value === fallback);

  return (
    <>
      {shows("ai.onLimit") && (
        <SettingsRow {...rowProps("ai.onLimit")}>
          <SettingsSelect
            aria-label={tr("advanced:whenTheClaudeAccountHitsALimit")}
            value={settings.aiOnLimit ?? ""}
            onChange={(e) => void update({ aiOnLimit: e.target.value === "switch" ? "switch" : undefined })}
          >
            <option value="">{tr("advanced:askMe")}</option>
            <option value="switch">{tr("advanced:switchToAnAccountWithRoom")}</option>
          </SettingsSelect>
        </SettingsRow>
      )}
      {shows("ai.limitFallback") && (
        <SettingsRow {...rowProps("ai.limitFallback")}>
          <SettingsSelect
            aria-label={tr("advanced:whenEveryAccountIsAtALimit")}
            value={fallback}
            onChange={(e) => void update({ aiLimitFallback: e.target.value || undefined })}
          >
            <option value="">{tr("advanced:stop")}</option>
            {agents.map((o) => (
              <option key={o.value} value={o.value}>
                {tr("advanced:writeItWith")} {o.label}
              </option>
            ))}
          </SettingsSelect>
        </SettingsRow>
      )}
    </>
  );
}
