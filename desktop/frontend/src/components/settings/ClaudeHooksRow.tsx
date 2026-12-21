import { i18n, useCoreText } from "../../i18n";
import { useState } from "react";
import { toast } from "../../notifications/toast";
import { rowProps } from "../../settings-registry";
import { SettingsRow } from "../SettingsRow";
import { BTN_SECONDARY } from "../ui/buttons";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import type { ClaudeHooksCheck } from "./machineCommands";
import { useSettingsTarget } from "./settingsTarget";
import { Spinner } from "./Spinner";

type HooksStatus =
  | "idle"
  | "checking"
  | "installed"
  | "missing"
  | "no-settings"
  | "disabled"
  | "no-helper";

const HOOKS_STATUS: Record<Exclude<HooksStatus, "idle">, { text: string; tone: string }> = {
  checking: { get text() { return i18n.t("advanced:checking"); }, tone: "text-[var(--text-muted)]" },
  installed: { get text() { return i18n.t("advanced:hooksInstalledCorrectly"); }, tone: "text-[var(--accent-green-text)]" },
  missing: { get text() { return i18n.t("advanced:hooksNotConfigured"); }, tone: "text-[var(--accent-amber-text)]" },
  "no-settings": { get text() { return i18n.t("advanced:claudeCodeSettingsNotFound"); }, tone: "text-[var(--accent-amber-text)]" },
  disabled: {
    get text() { return i18n.t("advanced:claudeCodeSSettingsTurnItsHooks"); },
    tone: "text-[var(--accent-amber-text)]",
  },
  "no-helper": {
    get text() { return i18n.t("advanced:partOfLpmIsMissingSoClaude"); },
    tone: "text-[var(--accent-amber-text)]",
  },
};

function hooksStatus(check: ClaudeHooksCheck): HooksStatus {
  if (!check.settingsExists) return "no-settings";
  if (check.hooksDisabled) return "disabled";
  if (check.helperMissing) return "no-helper";
  return check.hooksInstalled ? "installed" : "missing";
}

// The hooks that let Claude Code report its progress, checked and reinstalled
// on the machine being configured.
export function ClaudeHooksRow() {
  const tr = useCoreText();
  const { commands } = useSettingsTarget();
  const [status, setStatus] = useState<HooksStatus>("idle");
  const [showResetDialog, setShowResetDialog] = useState(false);
  const [resetting, setResetting] = useState(false);

  const check = async () => {
    setStatus("checking");
    try {
      const next = hooksStatus(await commands.checkClaudeHooks());
      setStatus(next);
      if (next === "missing") setShowResetDialog(true);
    } catch {
      setStatus("idle");
    }
  };

  const reset = async () => {
    setResetting(true);
    try {
      await commands.resetClaudeHooks();
      setStatus("installed");
      setShowResetDialog(false);
      toast.success(tr("advanced:claudeCodeHooksReinstalled"));
    } catch (err) {
      toast.error(tr("advanced:failedToResetHooksError", { error: err }));
    } finally {
      setResetting(false);
    }
  };

  return (
    <>
      <SettingsRow
        {...rowProps("ai.claudeHooks")}
        below={
          status !== "idle" && (
            <p role="status" className={`mt-1 text-[11px] ${HOOKS_STATUS[status].tone}`}>
              {HOOKS_STATUS[status].text}
            </p>
          )
        }
      >
        <div className="flex items-center gap-2">
          <button onClick={check} disabled={status === "checking" || resetting} className={BTN_SECONDARY}>
            {status === "checking" ? <Spinner /> : tr("advanced:check")}
          </button>
          <button onClick={reset} disabled={resetting || status === "checking"} className={BTN_SECONDARY}>
            {resetting ? <Spinner /> : tr("advanced:reset")}
          </button>
        </div>
      </SettingsRow>
      <ConfirmDialog
        open={showResetDialog}
        title={tr("advanced:resetClaudeCodeHooks")}
        body={tr("advanced:claudeCodeHooksAreNotConfiguredCorrectly")}
        confirmLabel={tr("advanced:reset")}
        disabled={resetting}
        onCancel={() => setShowResetDialog(false)}
        onConfirm={reset}
      />
    </>
  );
}
