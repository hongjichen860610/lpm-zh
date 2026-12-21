import { useCoreText } from "../../i18n";
import { useState } from "react";
import { BrowserOpenURL } from "../../../bridge/runtime";
import { SetupStep as Step } from "../SetupStep";
import { BTN_PRIMARY, BTN_SECONDARY } from "../ui/buttons";
import type { MailCommands } from "./mailCommands";

const TWO_STEP_URL = "https://myaccount.google.com/signinoptions/twosv";
const APP_PASSWORDS_URL = "https://myaccount.google.com/apppasswords";

const FIELD =
  "w-full rounded-md border border-[var(--border)] bg-[var(--bg-primary)] px-2 py-1 text-sm placeholder:text-[var(--text-muted)]";
const LINK =
  "text-[12px] font-medium text-[var(--text-secondary)] underline underline-offset-2 hover:text-[var(--text-primary)]";

// Connecting Gmail with an app password: Google offers one once 2-Step
// Verification is on, shows its 16 letters once, and lpm signs in with them to
// check before keeping them.
export function MailAccountForm({
  mail,
  onAdded,
  onCancel,
}: {
  mail: MailCommands;
  onAdded: () => void;
  onCancel?: () => void;
}) {
  const tr = useCoreText();
  const [address, setAddress] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const ready = address.trim() !== "" && password.trim() !== "" && !busy;

  const connect = async () => {
    if (!ready) return;
    setBusy(true);
    setProblem(null);
    try {
      await mail.add(name, address, password);
      onAdded();
    } catch (err) {
      setProblem(String(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4 px-4 py-4">
      <ol className="space-y-4">
        <Step n={1} title={tr("advanced:turnOn2StepVerificationInYour")} done={false} current>
          <button type="button" onClick={() => BrowserOpenURL(TWO_STEP_URL)} className={LINK}>
            {tr("advanced:open2StepVerification")}
          </button>
        </Step>
        <Step n={2} title={tr("advanced:makeAnAppPasswordNamedLpm")} done={false} current>
          <p className="text-[12px] leading-5 text-[var(--text-muted)]">
            {tr("advanced:nameItLpmAndPressCreateGoogle")}
          </p>
          <button type="button" onClick={() => BrowserOpenURL(APP_PASSWORDS_URL)} className={LINK}>
            {tr("advanced:openAppPasswords")}
          </button>
        </Step>
        <Step n={3} title={tr("advanced:pasteItHere")} done={false} current busy={busy}>
          <div className="grid max-w-md grid-cols-[7rem_1fr] items-center gap-x-3 gap-y-2 text-[12px] text-[var(--text-secondary)]">
            <label htmlFor="mail-address">{tr("advanced:gmailAddress")}</label>
            <input
              id="mail-address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="you@gmail.com"
              autoComplete="off"
              spellCheck={false}
              className={FIELD}
            />
            <label htmlFor="mail-password">{tr("advanced:appPassword")}</label>
            <input
              id="mail-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") void connect();
              }}
              placeholder={tr("advanced:16LettersFromGoogle")}
              autoComplete="off"
              spellCheck={false}
              className={FIELD}
            />
            <label htmlFor="mail-name">{tr("advanced:name")}</label>
            <input
              id="mail-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={tr("advanced:optionalLikePersonal")}
              autoComplete="off"
              spellCheck={false}
              className={FIELD}
            />
          </div>
          {problem && <p className="text-[12px] leading-snug text-[var(--accent-amber-text)]">{problem}</p>}
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => void connect()} disabled={!ready} className={BTN_PRIMARY}>
              {busy ? tr("advanced:signingIn") : tr("advanced:connect")}
            </button>
            {onCancel && (
              <button type="button" onClick={onCancel} disabled={busy} className={BTN_SECONDARY}>
                {tr("advanced:cancel")}
              </button>
            )}
          </div>
        </Step>
      </ol>
      <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">
        {tr("advanced:theAppPasswordIsKeptWithThis")}
      </p>
    </div>
  );
}
