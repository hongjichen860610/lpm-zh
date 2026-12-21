import { useCoreText } from "../../i18n";
import { useState } from "react";
import { isMac } from "../../platform";
import { rowProps } from "../../settings-registry";
import type { View } from "../../store/app";
import { ComposerActionsModal } from "../ComposerActionsModal";
import { SettingsRow } from "../SettingsRow";
import { SettingsSection } from "../SettingsSection";
import { StatusLineRowPreview } from "../StatusLineRowPreview";
import { BTN_SECONDARY } from "../ui/buttons";
import { Toggle } from "../ui/Toggle";
import { AgentArchiveSettingsSection } from "./AgentArchiveSettingsSection";
import { AgentToolsRow } from "./AgentToolsRow";
import { DictationSettingsRow } from "./DictationSettingsRow";
import { AIModelSettingsRow } from "./AIModelSettingsRow";
import { ClaudeHooksRow } from "./ClaudeHooksRow";
import { SettingsLink } from "./SettingsLink";
import { useRowReach, useSettingsTarget } from "./settingsTarget";

const NOTE = "mt-1 text-[11px] text-[var(--text-muted)]";

// Settings › Agents: how agents start, the model lpm itself writes with, how
// you write to them, how they sit in the sidebar, and what lpm adds to each
// agent CLI.
export function AgentsPane({ onNavigate }: { onNavigate: (view: View) => void }) {
  const tr = useCoreText();
  const shows = useRowReach();
  const { settings, update, commands } = useSettingsTarget();
  const [editingActions, setEditingActions] = useState(false);
  const dictation = isMac && shows("ai.voiceToText");
  const messageInput =
    shows("terminal.input") || shows("terminal.autoCloseComposer") || shows("agents.quickActions") || dictation;

  return (
    <>
      <SettingsSection title={tr("advanced:startingAgents")}>
        {shows("terminal.pickAgentOnNewTab") && (
          <SettingsRow {...rowProps("terminal.pickAgentOnNewTab")}>
            <Toggle
              aria-label={tr("advanced:pickAnAgentForNewTabs")}
              enabled={settings.pickAgentOnNewTab ?? false}
              onChange={(v) => void update({ pickAgentOnNewTab: v })}
            />
          </SettingsRow>
        )}
        <SettingsRow {...rowProps("agents.keepRunning")}>
          <Toggle
            aria-label={tr("advanced:keepAgentsRunningWhenLpmQuits")}
            enabled={settings.keepTerminalsRunning ?? true}
            onChange={(v) => void update({ keepTerminalsRunning: v })}
          />
        </SettingsRow>
      </SettingsSection>

      {shows("git.aiModel") && (
        <SettingsSection title={tr("advanced:aiWriting")}>
          <AIModelSettingsRow />
        </SettingsSection>
      )}

      {messageInput && (
        <SettingsSection title={tr("advanced:messageInput")}>
          {shows("terminal.input") && (
            <SettingsRow {...rowProps("terminal.input")}>
              <Toggle
                aria-label={tr("advanced:showTheMessageInput")}
                enabled={settings.composerOpen ?? true}
                onChange={(v) => void update({ composerOpen: v })}
              />
            </SettingsRow>
          )}
          {shows("terminal.autoCloseComposer") && (
            <SettingsRow {...rowProps("terminal.autoCloseComposer")}>
              <Toggle
                aria-label={tr("advanced:closeADraftOnceItSSent")}
                enabled={settings.autoCloseComposerOnSend ?? true}
                onChange={(v) => void update({ autoCloseComposerOnSend: v })}
              />
            </SettingsRow>
          )}
          {shows("agents.quickActions") && (
            <SettingsRow {...rowProps("agents.quickActions")}>
              <button onClick={() => setEditingActions(true)} className={BTN_SECONDARY}>
                {tr("advanced:edit")}
              </button>
            </SettingsRow>
          )}
          {dictation && <DictationSettingsRow />}
        </SettingsSection>
      )}

      <AgentArchiveSettingsSection />

      {(shows("ai.statusLine") || shows("ai.claudeHooks")) && (
        <SettingsSection title="Claude Code">
          {shows("ai.statusLine") && (
            <SettingsRow
              {...rowProps("ai.statusLine")}
              below={
                <>
                  <StatusLineRowPreview agent="claude" statusLine={commands.statusLine} />
                  {shows("accounts.readClaudeUsage") && (
                    <p className={NOTE}>
                      <SettingsLink tab="accounts" row="accounts.readClaudeUsage">
                        {tr("advanced:readClaudeUsage")}
                      </SettingsLink>{" "}
                      {tr("advanced:addsLpmToThisLineToo")}
                    </p>
                  )}
                </>
              }
            >
              <button onClick={() => onNavigate("claude-statusline")} className={BTN_SECONDARY}>
                {tr("advanced:customize")}
              </button>
            </SettingsRow>
          )}
          {shows("ai.claudeHooks") && <ClaudeHooksRow />}
        </SettingsSection>
      )}

      {shows("ai.codexStatusLine") && (
        <SettingsSection title="Codex">
          <SettingsRow
            {...rowProps("ai.codexStatusLine")}
            below={<StatusLineRowPreview agent="codex" statusLine={commands.statusLine} />}
          >
            <button onClick={() => onNavigate("codex-statusline")} className={BTN_SECONDARY}>
              {tr("advanced:customize")}
            </button>
          </SettingsRow>
        </SettingsSection>
      )}

      {shows("general.agentTools") && (
        <SettingsSection title={tr("advanced:lpmForYourAgents")}>
          <AgentToolsRow />
        </SettingsSection>
      )}

      {shows("ai.accounts") && (
        <p className="mt-6 px-0.5 text-[11px] leading-relaxed text-[var(--text-muted)]">
          {tr("advanced:claudeAccountsAndPlanLimitsAreIn")}{" "}
          <SettingsLink tab="accounts" row="ai.accounts">
            {tr("settings:tabs.accounts")}
          </SettingsLink>
          .
        </p>
      )}

      {shows("agents.quickActions") && (
        <ComposerActionsModal open={editingActions} onClose={() => setEditingActions(false)} title={tr("advanced:quickActions")} />
      )}
    </>
  );
}
