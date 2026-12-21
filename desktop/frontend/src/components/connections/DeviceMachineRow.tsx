import { useCoreText } from "../../i18n";
import type { PeerHostDevice } from "../../peer/usePeerState";
import { MachineRowShell } from "./MachineRowShell";
import { AgentsBothLine } from "./AgentsBothLine";
import { RowLink } from "./RowLink";
import { RowLinks } from "./RowLinks";
import { MACHINE as M } from "../../i18n/machineLabels";

// A computer that opens this one, which this one doesn't open (yet).
export function DeviceMachineRow({
  device,
  open,
  onToggle,
  hostEnabled,
  onRemoveAccess,
  onPasteInvite,
}: {
  device: PeerHostDevice;
  open: boolean;
  onToggle: () => void;
  hostEnabled: boolean;
  onRemoveAccess: (device: PeerHostDevice) => void;
  onPasteInvite: () => void;
}) {
  const tr = useCoreText();
  const name = device.name || M.Noun;

  return (
    <MachineRowShell
      name={name}
      live={false}
      status={
        <p className="truncate text-[11px] text-[var(--text-muted)]">
          {hostEnabled
            ? tr("connected:canOpenDeviceSProjectsFromOver", { device: M.thisMachine })
            : tr("connected:canOpenDeviceOnceAllowControlIs", { device: M.thisMachine })}
        </p>
      }
      open={open}
      onToggle={onToggle}
    >
      <AgentsBothLine name={name} peer={null} device={device} hostEnabled={hostEnabled} />
      <RowLinks>
        <RowLink label={tr("connected:openItsProjectsHereAlt")} onClick={onPasteInvite} />
        <RowLink label={tr("connected:removeAccess")} destructive onClick={() => onRemoveAccess(device)} />
      </RowLinks>
    </MachineRowShell>
  );
}
