import { useCoreText } from "../../i18n";
import { PeerSetEnabled } from "../../../bridge/commands";
import type { PeerClient, PeerHostDevice } from "../../peer/usePeerState";
import { autoSyncHint, canSyncNow, type SyncDiff } from "../../peer/usePeerSync";
import { MACHINE as M } from "../../i18n/machineLabels";
import { usePeerRowActions } from "./usePeerRowActions";
import { MachineRowShell } from "./MachineRowShell";
import { AgentsBothLine } from "./AgentsBothLine";
import { ConfigSyncLine } from "./ConfigSyncLine";
import { DetailLine } from "./DetailLine";
import { KeepAwakeLink } from "./KeepAwakeLink";
import { MoreLink } from "./MoreLink";
import { RowLink } from "./RowLink";
import { RowLinks } from "./RowLinks";
import type { RowMenuItem } from "./RowMenu";
import { SECONDARY_BUTTON } from "../mobile/styles";

// A computer this one opens, and — when it opens this one too — that direction
// in the same row: two switches for what the two share, and the rest as links.
export function PeerMachineRow({
  peer,
  device,
  open,
  onToggle,
  hostEnabled,
  pairing,
  refresh,
  syncDiff,
  syncBusy,
  onSyncNow,
  onKeepInSync,
  onDisconnect,
  onRemoveAccess,
  onAllow,
}: {
  peer: PeerClient;
  device: PeerHostDevice | null;
  open: boolean;
  onToggle: () => void;
  hostEnabled: boolean;
  // An invite is out already, so letting it open this one is pasting that there.
  pairing: boolean;
  refresh: () => Promise<void>;
  syncDiff: SyncDiff | undefined;
  syncBusy: string | null;
  onSyncNow: () => void;
  onKeepInSync: () => Promise<void>;
  onDisconnect: (peer: PeerClient) => void;
  onRemoveAccess: (device: PeerHostDevice) => void;
  onAllow: () => void;
}) {
  const tr = useCoreText();
  const { name, live, status, quickAction, upkeep, rename, disconnect, removal, dialogs } = usePeerRowActions({
    peer,
    onRemove: onDisconnect,
    refresh,
  });
  const setEnabled = (on: boolean) => void PeerSetEnabled(peer.slug, on).then(refresh);
  const syncsItself = !!peer.autoSync && !autoSyncHint(peer);

  const more: RowMenuItem[] = [
    ...(canSyncNow(peer, syncDiff, syncBusy) && !syncsItself
      ? [{ label: tr("connected:syncConfigNow"), onClick: onSyncNow }]
      : []),
    ...(!device && !pairing ? [{ label: tr("connected:letItOpenDevice", { device: M.thisMachine }), onClick: onAllow }] : []),
    ...(peer.enabled ? [{ label: tr("connected:pauseConnection"), onClick: () => setEnabled(false) }] : []),
    ...(device
      ? [{ label: tr("connected:stopItOpeningDevice", { device: M.thisMachine }), destructive: true, onClick: () => onRemoveAccess(device) }]
      : []),
    ...upkeep,
    ...removal,
  ];

  return (
    <>
      <MachineRowShell
        name={name}
        badge={device ? tr("connected:bothWays") : undefined}
        live={live}
        status={status}
        action={quickAction}
        open={open}
        onToggle={onToggle}
      >
        {peer.enabled ? (
          <>
            <AgentsBothLine name={name} peer={peer} device={device} hostEnabled={hostEnabled} />
            <ConfigSyncLine
              name={name}
              peer={peer}
              diff={syncDiff}
              checking={syncBusy === peer.slug}
              onTurnOn={onKeepInSync}
            />
          </>
        ) : (
          <DetailLine title={tr("connected:paused")} subtitle={tr("connected:itsProjectsDonTShowHereAnd")}>
            <button type="button" onClick={() => setEnabled(true)} className={SECONDARY_BUTTON}>
              {tr("connected:resume")}
            </button>
          </DetailLine>
        )}
        <RowLinks>
          <RowLink {...rename} />
          {live && <KeepAwakeLink slug={peer.slug} name={name} />}
          {more.length > 0 && <MoreLink items={more} />}
          <RowLink {...disconnect} />
        </RowLinks>
      </MachineRowShell>
      {dialogs}
    </>
  );
}
