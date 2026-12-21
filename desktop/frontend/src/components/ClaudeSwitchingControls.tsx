import { i18n, useCoreText } from "../i18n";
import { accountLabel } from "../claudePoolText";
import { rowProps } from "../settings-registry";
import type { ClaudePool } from "../store/claudePool";
import { SettingsRow } from "./SettingsRow";
import type { ClaudeAccountsSource } from "./settings/useClaudeAccountsSource";
import { useClaudeReadings } from "./settings/useClaudeReadings";
import { BTN_SECONDARY } from "./ui/buttons";
import { SegmentedControl } from "./ui/SegmentedControl";
import { Toggle } from "./ui/Toggle";

const UNAVAILABLE: Record<string, string> = {
  get headless() { return i18n.t("interface:thisServerRunsAnOlderLpmUpdate"); },
  get ambient() { return i18n.t("interface:lpmWasOpenedWithAClaudeConfig"); },
  get profile() { return i18n.t("interface:yourShellProfileSetsAClaudeConfig"); },
};


interface ClaudeSwitchingControlsProps {
  pool: ClaudePool;
  source: ClaudeAccountsSource;
  busy: boolean;
  run: (fn: () => Promise<void>) => Promise<void>;
}

function statusLine(pool: ClaudePool): string {
  if (pool.unavailable) return UNAVAILABLE[pool.unavailable];
  if (!pool.enabled) return i18n.t("interface:offProjectsWithoutTheirOwnAccountUse");
  return i18n.t("interface:newSessionsStartOnTheFirstAccount", { limit: pool.switchAt });
}

/** Settings › Accounts & usage › Claude: the switch that lets accounts take
 *  turns, why it's held back, and what happens near a limit. */
export function ClaudeSwitchingControls({ pool, source, busy, run }: ClaudeSwitchingControlsProps) {
  const tr = useCoreText();
  const { updatePool, resumePool, askConsent } = source;
  const setReadings = useClaudeReadings();

  // Turning on always asks: it confirms every account that will take turns,
  // including ones added to a project's own list while switching was off.
  const toggle = () => {
    if (pool.enabled) return void run(() => updatePool({ enabled: false }));
    askConsent({ patch: { enabled: true } });
  };

  return (
    <>
      <SettingsRow
        {...rowProps("ai.accountSwitching")}
        below={
          <p
            className={`mt-1 text-[11px] leading-relaxed ${
              pool.unavailable ? "text-[var(--accent-amber-text)]" : "text-[var(--text-secondary)]"
            }`}
          >
            {statusLine(pool)}
          </p>
        }
        details={<p>{tr("interface:needMoreRoomOnOneAccountUsage")}</p>}
      >
        <Toggle
          enabled={pool.enabled}
          onChange={toggle}
          disabled={busy || (!!pool.unavailable && !pool.enabled)}
          aria-label={tr("interface:switchAccountsAutomatically")}
        />
      </SettingsRow>

      {pool.enabled && !pool.consented && !pool.unavailable && (
        <div className="flex flex-wrap items-center gap-4 bg-[color-mix(in_srgb,var(--accent-amber)_8%,transparent)] px-4 py-3">
          <div className="min-w-0 flex-1">
            <div className="text-sm font-medium text-[var(--text-primary)]">{tr("interface:confirmYourAccountsAgain")}</div>
            <div className="text-[11px] text-[var(--text-muted)]">
              {tr("interface:theNoticeAboutSwitchingChangedNewSessions")}
            </div>
          </div>
          <button
            type="button"
            className={BTN_SECONDARY}
            disabled={busy}
            onClick={() => askConsent({ patch: { enabled: true } })}
          >
            {tr("navigation:group_Review")}
          </button>
        </div>
      )}

      {pool.enabled && pool.paused && (
        <div className="flex flex-wrap items-center gap-4 bg-[color-mix(in_srgb,var(--accent-red)_7%,transparent)] px-4 py-3">
          <div className="min-w-0 flex-1">
            <div className="text-sm font-medium text-[var(--text-primary)]">{tr("interface:switchingIsPaused")}</div>
            <div className="text-[11px] text-[var(--text-muted)]">
              {pool.paused === "hold"
                ? i18n.t("interface:accountWasPutOnHoldLpmWon", { account: accountLabel(pool.held ?? "", pool, source.accounts) })
                : i18n.t("interface:readClaudeUsageIsOffSoLpm")}
            </div>
          </div>
          {pool.paused === "hold" ? (
            <button type="button" className={BTN_SECONDARY} disabled={busy} onClick={() => void run(resumePool)}>
              {tr("interface:holdLiftedTurnBackOn")}
            </button>
          ) : (
            <button type="button" className={BTN_SECONDARY} disabled={busy} onClick={() => void run(() => setReadings(true))}>
              {tr("interface:turnOnReadClaudeUsage")}
            </button>
          )}
        </div>
      )}

      <SettingsRow label={tr("interface:beforeSwitching")} description={pool.enabled ? i18n.t("interface:askMeFirstOrSwitchOnIts") : tr("interface:turnOnSwitchAccountsAutomaticallyToUse")}>
        <SegmentedControl
          ariaLabel={tr("interface:beforeSwitching")}
          value={pool.mode}
          options={[
            {
              value: "ask",
              label: i18n.t("interface:askMeFirst"),
              tooltip: i18n.t("interface:lpmAsksInTheSidebarBeforeNew"),
              disabled: !pool.enabled,
            },
            {
              value: "auto",
              label: i18n.t("interface:switchOnItsOwn"),
              tooltip: i18n.t("interface:newSessionsMoveToTheNextAccount"),
              disabled: !pool.enabled,
            },
          ]}
          onChange={(mode) => void run(() => updatePool({ mode }))}
        />
      </SettingsRow>
    </>
  );
}
