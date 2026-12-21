import { useCoreText } from "../../i18n";
import type { PeerHostPairing } from "../../peer/usePeerState";
import { encodeInvite } from "../../peer/invite";
import { InviteChip } from "./InviteChip";
import { MACHINE as M } from "../../i18n/machineLabels";

// An invite this machine made, waiting to be pasted on the other one. It stays
// in the list until it's used or cancelled: closing the pane never cancels it.
export function PairingInviteRow({ pairing, onCancel }: { pairing: PeerHostPairing; onCancel: () => void }) {
  const tr = useCoreText();
  const invite = encodeInvite({ hosts: pairing.hosts, port: pairing.port, code: pairing.code, fp: pairing.fp });

  return (
    <div
      className="px-4 py-4"
      style={{ backgroundColor: "color-mix(in srgb, var(--accent-green) 5%, transparent)" }}
    >
      <p className="text-sm font-medium text-[var(--text-primary)]">{tr("connected:waitingFor")} {M.anotherMachine} {tr("connected:toJoin")}</p>
      <p className="mb-3 mt-0.5 text-[11px] leading-relaxed text-[var(--text-muted)]">
        {tr("connected:copyThisInviteAndPasteItOn")} {M.otherMachine}{tr("connected:itWorksOnceAndStaysActiveUntil")}
      </p>
      <InviteChip invite={invite} />
      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="min-w-0 truncate text-[11px] text-[var(--text-muted)]">
          {tr("connected:orEnterManually")}{" "}
          <span className="font-mono tracking-widest text-[var(--text-secondary)]">{pairing.code}</span> ·{" "}
          {pairing.hosts[0]}:{pairing.port}
        </p>
        <button
          onClick={onCancel}
          className="shrink-0 rounded-md px-2.5 py-1 text-xs text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--accent-red)]"
        >
          {tr("connected:cancel")}
        </button>
      </div>
    </div>
  );
}
