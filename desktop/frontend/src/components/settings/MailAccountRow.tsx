import { i18n, useCoreText } from "../../i18n";
import { useState } from "react";
import { toast } from "../../notifications/toast";
import { BTN_SECONDARY } from "../ui/buttons";
import type { MailAccount } from "./mailCommands";

const STATES: Record<MailAccount["state"], { dot: string; text: string }> = {
  listening: { dot: "bg-[var(--accent-green)]", get text() { return i18n.t("advanced:listeningForNewMail"); } },
  connecting: { dot: "animate-pulse bg-[var(--accent-amber)]", get text() { return i18n.t("advanced:connecting"); } },
  off: { dot: "bg-[var(--text-muted)]", get text() { return i18n.t("advanced:notListeningNoAutomationHereUsesIt"); } },
  problem: { dot: "bg-[var(--accent-red)]", get text() { return i18n.t("advanced:canTListen"); } },
};

// One connected account: whether lpm is listening to it now, and why not.
export function MailAccountRow({ account, onRemove }: { account: MailAccount; onRemove: () => Promise<void> }) {
  const tr = useCoreText();
  const [busy, setBusy] = useState(false);
  const state = STATES[account.state] ?? STATES.off;
  const remove = async () => {
    setBusy(true);
    try {
      await onRemove();
    } catch (err) {
      toast.error(tr("advanced:couldnTRemoveTheAccount"), { description: String(err) });
      setBusy(false);
    }
  };
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3" data-mail-account={account.id}>
      <div className="min-w-0 flex-[1_1_12rem]">
        <p className="truncate text-sm font-medium text-[var(--text-primary)]">{account.name}</p>
        {account.name !== account.address && (
          <p className="truncate text-[11px] text-[var(--text-muted)]">{account.address}</p>
        )}
        <p className="mt-1 flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)]">
          <span aria-hidden className={`h-1.5 w-1.5 shrink-0 rounded-full ${state.dot}`} />
          {state.text}
        </p>
        {account.state === "problem" && account.problem && (
          <p className="mt-1 text-[11px] leading-snug text-[var(--accent-amber-text)]">{account.problem}</p>
        )}
      </div>
      <button type="button" onClick={() => void remove()} disabled={busy} className={BTN_SECONDARY}>
        {tr("advanced:remove")}
      </button>
    </div>
  );
}
