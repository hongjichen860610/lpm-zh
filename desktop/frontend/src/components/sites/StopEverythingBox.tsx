import { useCoreText } from "../../i18n";
import { useState } from "react";
import { SignInsStopEverything } from "../../../bridge/commands";
import { toast } from "../../notifications/toast";
import { plural } from "../../projectArchive";
import { ConfirmDialog } from "../ui/ConfirmDialog";

// The way out when something looks wrong: every agent browser closed, every
// lpm profile signed out, and nothing signed in without asking again.
export function StopEverythingBox() {
  const tr = useCoreText();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);

  const stop = async () => {
    setAsking(false);
    setBusy(true);
    try {
      const changed = await SignInsStopEverything();
      toast.success(tr("services:stoppedEveryAgentBrowserAndSignedOut"), {
        description: changed
          ? `${plural(changed, "login")} went back to Ask me each time.`
          : undefined,
      });
    } catch (err) {
      toast.error(tr("services:couldnTStopEverything"), { description: String(err) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl border border-[var(--accent-red)]/30 bg-[var(--accent-red)]/5 px-4 py-3.5">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <h2 className="text-[13px] font-semibold text-[var(--text-primary)]">
          {tr("services:stopEverything")}
        </h2>
        <p className="text-[12px] leading-snug text-[var(--text-muted)]">
          {tr("services:closesEveryAgentBrowserSignsEveryProject")}
        </p>
      </div>
      <button
        type="button"
        disabled={busy}
        onClick={() => setAsking(true)}
        className="rounded-md bg-[var(--accent-red)] px-3 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-85 disabled:opacity-40"
      >
        {busy ? tr("services:stopping") : tr("services:stopAndSignOutEverywhereMore")}
      </button>
      <ConfirmDialog
        open={asking}
        title={tr("services:stopAndSignOutEverywhere")}
        body="Every project's agents lose their sign-ins and the agent browsers close. Saved logins stay, and lpm asks you before using any of them again."
        confirmLabel={tr("services:stopEverything")}
        variant="destructive"
        onCancel={() => setAsking(false)}
        onConfirm={() => void stop()}
      />
    </section>
  );
}
