import { useCoreText } from "../../i18n";
import { rowProps } from "../../settings-registry";
import {
  DEFAULT_KEEP_FINISHED_AGENTS,
  DEFAULT_SEEN_SHOWN,
  DEFAULT_SHOW_PINNED_AGENT_TABS,
  SEEN_SHOWN_MAX,
  SEEN_SHOWN_MIN,
} from "../../store/settings";
import { SettingsRow } from "../SettingsRow";
import { SettingsSection } from "../SettingsSection";
import { Toggle } from "../ui/Toggle";
import { ArchiveAfterControl } from "./ArchiveAfterControl";
import { StepperControl } from "./StepperControl";
import { useRowReach, useSettingsTarget } from "./settingsTarget";

const ROW_IDS = [
  "general.keepFinishedAgents",
  "general.autoArchiveAgents",
  "general.seenAgentsShown",
  "general.showPinnedAgentTabs",
] as const;

export function AgentArchiveSettingsSection() {
  const tr = useCoreText();
  const { settings, update } = useSettingsTarget();
  const shows = useRowReach();
  const keep = settings.keepFinishedAgents ?? DEFAULT_KEEP_FINISHED_AGENTS;
  const shown = settings.seenAgentsShown ?? DEFAULT_SEEN_SHOWN;
  const keepPinned = settings.showPinnedAgentTabs ?? DEFAULT_SHOW_PINNED_AGENT_TABS;

  if (!ROW_IDS.some(shows)) return null;

  return (
    <SettingsSection title={tr("advanced:inTheSidebar")}>
      {shows("general.keepFinishedAgents") && (
        <SettingsRow
          {...rowProps("general.keepFinishedAgents")}
          details={
            <>
              <p>
                {tr("advanced:onAFinishedAgentStaysInThe")}
              </p>
              <p>
                {tr("advanced:offOpeningAFinishedAgentRemovesIts")}
              </p>
            </>
          }
        >
          <Toggle
            aria-label={tr("advanced:keepFinishedAgentsUntilArchived")}
            enabled={keep}
            onChange={(v) => void update({ keepFinishedAgents: v })}
          />
        </SettingsRow>
      )}
      {keep && shows("general.autoArchiveAgents") && (
        <SettingsRow {...rowProps("general.autoArchiveAgents")} nested>
          <ArchiveAfterControl
            value={settings.autoArchiveAgentsAfter}
            onChange={(value) => void update({ autoArchiveAgentsAfter: value })}
          />
        </SettingsRow>
      )}
      {keep && shows("general.seenAgentsShown") && (
        <SettingsRow {...rowProps("general.seenAgentsShown")} nested>
          <StepperControl
            value={String(shown)}
            label={tr("advanced:seenAgentsPerProject")}
            canDecrease={shown > SEEN_SHOWN_MIN}
            canIncrease={shown < SEEN_SHOWN_MAX}
            onDecrease={() => void update({ seenAgentsShown: shown - 1 })}
            onIncrease={() => void update({ seenAgentsShown: shown + 1 })}
          />
        </SettingsRow>
      )}
      {shows("general.showPinnedAgentTabs") && (
        <SettingsRow
          {...rowProps("general.showPinnedAgentTabs")}
          details={
            <>
              <p>
                {tr("advanced:onAPinnedTabRunningAnAgent")}
              </p>
              <p>{tr("advanced:offAPinnedTabShowsOnlyWhile")}</p>
            </>
          }
        >
          <Toggle
            aria-label={tr("advanced:keepPinnedTabsInTheSidebar")}
            enabled={keepPinned}
            onChange={(v) => void update({ showPinnedAgentTabs: v })}
          />
        </SettingsRow>
      )}
    </SettingsSection>
  );
}
