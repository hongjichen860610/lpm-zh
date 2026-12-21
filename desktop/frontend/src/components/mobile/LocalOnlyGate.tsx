import { useCoreText } from "../../i18n";
import { Wifi } from "lucide-react";
import { PRIMARY_BUTTON, QUIET_BUTTON, SECONDARY_BUTTON } from "./styles";

/** Shown in place of a pairing code that can't work away from home: what that
 *  means, the fix, and pairing for this network only as a choice made knowingly. */
export function LocalOnlyGate({
  machine,
  isThisMachine,
  onSetUpTailscale,
  onAccept,
  onCancel,
}: {
  machine: string;
  isThisMachine: boolean;
  onSetUpTailscale?: () => void;
  onAccept: () => void;
  onCancel: () => void;
}) {
  const tr = useCoreText();
  return (
    <div className="mt-4">
      <div className="flex gap-3 rounded-lg border border-[var(--border)] px-3.5 py-3">
        <div
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
          style={{
            backgroundColor: "color-mix(in srgb, var(--accent-amber) 16%, transparent)",
            color: "var(--accent-amber-text)",
          }}
        >
          <Wifi size={15} />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-[var(--text-primary)]">{tr("connected:thisCodeWonTWorkAwayFrom")}</p>
          <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
            {tr(isThisMachine ? "connected:localOnly" : "connected:remoteOnly", { machine })}
          </p>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
        <button onClick={onCancel} className={QUIET_BUTTON}>
          {tr("connected:cancel")}
        </button>
        <button onClick={onAccept} className={onSetUpTailscale ? SECONDARY_BUTTON : PRIMARY_BUTTON}>
          {tr("connected:pairForThisNetworkOnly")}
        </button>
        {onSetUpTailscale && (
          <button onClick={onSetUpTailscale} className={PRIMARY_BUTTON}>
            {tr("connected:setUpTailscale")}
          </button>
        )}
      </div>
    </div>
  );
}
