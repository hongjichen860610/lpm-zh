import { i18n, useCoreText } from "../i18n";
import { Check, CircleAlert } from "lucide-react";
import { copyToClipboard } from "../copyToClipboard";
import { toast } from "../notifications/toast";
import { sameLoginLine, signedInLine, waitingLine, type ClaudeLoginStatus } from "../claudeLoginStatus";
import { Spinner } from "./settings/Spinner";

interface ClaudeLoginStatusStripProps {
  status: ClaudeLoginStatus;
  // Signed in as asked: nothing left to wait for.
  done: boolean;
  // The sign-in stopped running.
  ended: boolean;
  // The link to sign in with, for opening somewhere else than the browser.
  link: string | null;
  // Starts the sign-in over, offered while the login is still another profile's
  // and once the sign-in stopped without one.
  onRetry: () => void;
}

type Step = "done" | "shared" | "stopped" | "waiting";

const ACCENT: Record<Step, string> = { done: "green", shared: "orange", stopped: "orange", waiting: "blue" };

const LINE: Record<Step, (status: ClaudeLoginStatus) => string> = {
  done: signedInLine,
  shared: sameLoginLine,
  stopped: () => i18n.t("workspace:theSignInStoppedBeforeItFinished"),
  waiting: waitingLine,
};

const HINT: Partial<Record<Step, string>> = {
  get shared() { return i18n.t("workspace:switchAccountsOnClaudeAiAndSign"); },
  get waiting() { return i18n.t("workspace:forADifferentOneOpenTheLink"); },
};

const ACTION =
  "shrink-0 rounded-md border border-[var(--border)] bg-[var(--bg-primary)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)]";

function stepOf(status: ClaudeLoginStatus, done: boolean, ended: boolean): Step {
  if (done) return "done";
  if (status.signedIn && status.sameAsName) return "shared";
  return ended ? "stopped" : "waiting";
}

async function copyLink(link: string) {
  if (await copyToClipboard(link)) toast.success(i18n.t("workspace:linkCopiedOpenItInAPrivate"));
}

export function ClaudeLoginStatusStrip({ status, done, ended, link, onRetry }: ClaudeLoginStatusStripProps) {
  const tr = useCoreText();
  const step = stepOf(status, done, ended);
  const stuck = step === "shared" || step === "stopped";
  return (
    <div
      role="status"
      className="flex items-center gap-2 border-b border-[var(--border)] px-4 py-2 text-xs font-medium"
      style={{
        backgroundColor: `color-mix(in srgb, var(--accent-${ACCENT[step]}) 9%, transparent)`,
        color: `var(--accent-${ACCENT[step]}-text)`,
      }}
    >
      {step === "done" && <Check size={14} strokeWidth={2.25} />}
      {step === "waiting" && <Spinner size={12} />}
      {stuck && <CircleAlert size={14} strokeWidth={2.25} className="shrink-0" />}
      <div className="min-w-0 flex-1">
        <p className="truncate">{LINE[step](status)}</p>
        {HINT[step] && (
          <p className="mt-0.5 font-normal leading-snug text-[var(--text-secondary)]">
            {tr("workspace:yourBrowserSignsInWithTheClaude")} {HINT[step]}
          </p>
        )}
      </div>
      {step !== "done" && link && (
        <button type="button" onClick={() => void copyLink(link)} className={ACTION}>
          {tr("workspace:copyLink")}
        </button>
      )}
      {stuck && (
        <button type="button" onClick={onRetry} className={ACTION}>
          {tr("workspace:signInAgain")}
        </button>
      )}
    </div>
  );
}
