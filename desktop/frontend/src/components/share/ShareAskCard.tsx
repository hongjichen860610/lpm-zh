import { useCoreText } from "../../i18n";
import { PersonAvatar } from "./PersonAvatar";
import { ShareCard } from "./ShareCard";
import { MACHINE as M } from "../../i18n/machineLabels";
import { viaName, type ShareGuest } from "../../store/tabShares";

// A guest asking to type in a shared tab, answered for them alone.
export function ShareAskCard({
  guest,
  label,
  onAllow,
  onNotNow,
  onLater,
}: {
  guest: ShareGuest;
  label: string;
  onAllow: () => void;
  onNotNow: () => void;
  onLater: () => void;
}) {
  const tr = useCoreText();
  return (
    <ShareCard
      avatar={<PersonAvatar name={guest.name} size={32} dot={guest.connected ? "live" : "away"} />}
      title={tr("connected:nameAsksToType", { name: guest.name })}
      subtitle={tr("connected:inLabelFromSource", { label, source: viaName(guest.via) })}
      laterHint={tr("connected:answerLaterFromTheShareList")}
      onLater={onLater}
    >
      <p className="mt-2.5 text-[11px] leading-[1.45] text-[var(--text-muted)]">
        {tr("connected:only")} {guest.name} {tr("connected:getsTheKeyboardTheyCouldRunCommands")} {M.thisMachine} {tr("connected:fromThisTabUntilYouTakeIt")}
      </p>
      <div className="mt-3 flex justify-end gap-2">
        <button
          type="button"
          onClick={onNotNow}
          className="h-8 rounded-lg border border-[var(--border)] px-3 text-[13px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)]"
        >
          {tr("connected:notNow")}
        </button>
        <button
          type="button"
          onClick={onAllow}
          className="h-8 max-w-[200px] truncate rounded-lg bg-[var(--text-primary)] px-3 text-[13px] font-semibold text-[var(--bg-primary)] transition-opacity hover:opacity-90"
        >
          {tr("connected:let")} {guest.name} {tr("connected:type")}
        </button>
      </div>
    </ShareCard>
  );
}
