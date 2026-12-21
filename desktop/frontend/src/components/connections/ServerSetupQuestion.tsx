import { i18n, useCoreText } from "../../i18n";
import { useState } from "react";
import type { SetupAnswers, SetupNeed } from "../../peer/serverSetup";
import { modalErrorTextClass, modalInputClass, modalInputDefaults } from "../../forms/styles";
import { BTN_PRIMARY, BTN_QUIET } from "../ui/buttons";

// What a server setup stopped to ask: whether to trust a machine this computer
// has never connected to, the login password, or sudo's. A password typed here
// goes to that one run and is not kept anywhere.
export function ServerSetupQuestion({
  need,
  host,
  account,
  action = i18n.t("connected:continue"),
  onAnswer,
  onCancel,
}: {
  need: SetupNeed;
  host: string;
  account: string;
  action?: string;
  onAnswer: (answers: SetupAnswers) => void;
  onCancel: () => void;
}) {
  const tr = useCoreText();
  const [password, setPassword] = useState("");

  const submit = () => {
    if (need.kind === "trustHost") return onAnswer({ trustHost: true });
    if (!password) return;
    onAnswer(need.kind === "password" ? { password } : { sudoPassword: password });
    setPassword("");
  };

  const buttons = (label: string, ready: boolean) => (
    <div className="flex justify-end gap-2">
      <button type="button" onClick={onCancel} className={BTN_QUIET}>
        {tr("connected:cancel")}
      </button>
      <button type="submit" disabled={!ready} className={BTN_PRIMARY}>
        {label}
      </button>
    </div>
  );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="flex flex-col gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] px-3 py-2.5 text-[12px] text-[var(--text-secondary)]"
    >
      {need.kind === "trustHost" ? (
        <>
          <p className="font-medium text-[var(--text-primary)]">
            {tr("connected:thisComputerHasnTConnectedTo")} {host} {tr("connected:before")}
          </p>
          {need.fingerprint ? (
            <>
              <p className="leading-relaxed">
                {tr("connected:trustFingerprint", { host, type: need.keyType ?? "" })}
              </p>
              <code className="select-text break-all rounded-md bg-[var(--bg-primary)] px-2 py-1 font-mono text-[11px] text-[var(--text-primary)]">
                {need.fingerprint}
              </code>
              {need.keyType && (
                <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">
                  {tr("connected:verifyCommand", { host, command: `ssh-keygen -lf /etc/ssh/ssh_host_${need.keyType.toLowerCase()}_key.pub` })}
                </p>
              )}
            </>
          ) : (
            <p className="leading-relaxed">
              {tr("connected:lpmCouldnTReadItsFingerprintTo")}
            </p>
          )}
          {buttons(tr("connected:trustAndContinue"), true)}
        </>
      ) : (
        <>
          <label className="flex flex-col gap-1.5">
            <span className="font-medium text-[var(--text-primary)]">
              {need.kind === "password" ? tr("connected:passwordForAccount", { account }) : tr("connected:sudoPasswordOnHost", { host })}
            </span>
            <input
              {...modalInputDefaults}
              type="password"
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={modalInputClass}
            />
          </label>
          {need.retry && (
            <p className={modalErrorTextClass}>
              {need.kind === "password"
                ? tr("connected:hostDidnTAcceptThatPasswordTry", { host })
                : tr("connected:sudoDidnTAcceptThatPasswordTry")}
            </p>
          )}
          <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">
            {need.kind === "password"
              ? tr("connected:usedOnceToAddLpmSKey", { host })
              : tr("connected:lpmNeedsRootOnHostForThis", { host })}
          </p>
          {buttons(action, password.length > 0)}
        </>
      )}
    </form>
  );
}
