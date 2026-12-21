import { useCoreText } from "../i18n";
import { Link, MonitorUp, Power } from "lucide-react";
import {
  DownloadIcon,
  PencilIcon,
  PlusIcon,
  RefreshIcon,
  SettingsIcon,
  SmartphoneIcon,
  XIcon,
} from "./icons";
import { ContextMenuItem } from "./ui/ContextMenuItem";
import { ContextMenuSeparator } from "./ui/ContextMenuSeparator";
import { ContextMenuShell } from "./ui/ContextMenuShell";

interface PeerContextMenuProps {
  x: number;
  y: number;
  alias: string;
  connected: boolean;
  canReconnect: boolean;
  /// Set while the machine is behind and can be updated from here.
  updateLabel?: string;
  /// Set while it is turned off here, or no longer accepts this machine: what
  /// brings it back.
  onTurnOn?: () => void;
  onPairAgain?: () => void;
  /// Set while it may only be asleep and can be woken from here.
  onWake?: () => void;
  /// Where its connection is set up here, offered while it isn't connected.
  onConnectionSettings: () => void;
  onAddProject: () => void;
  /// Every agent of this computer's own projects, moved there to carry on.
  onMoveAgents?: () => void;
  onPairPhone: () => void;
  onSettings: () => void;
  onUpdate: () => void;
  onRename: () => void;
  onReconnect: () => void;
  onDisconnect: () => void;
  onClose: () => void;
}

export function PeerContextMenu({
  x,
  y,
  alias,
  connected,
  canReconnect,
  updateLabel,
  onTurnOn,
  onPairAgain,
  onWake,
  onConnectionSettings,
  onAddProject,
  onMoveAgents,
  onPairPhone,
  onSettings,
  onUpdate,
  onRename,
  onReconnect,
  onDisconnect,
  onClose,
}: PeerContextMenuProps) {
  const tr = useCoreText();
  const close = (fn: () => void) => () => {
    fn();
    onClose();
  };
  return (
    <ContextMenuShell x={x} y={y} minWidth={180} onClose={onClose}>
      {onTurnOn && <ContextMenuItem label={tr("connected:turnOnName", { name: alias })} icon={<Power size={13} />} onClick={close(onTurnOn)} />}
      {onPairAgain && <ContextMenuItem label={tr("connected:pairAgain")} icon={<Link size={13} />} onClick={close(onPairAgain)} />}
      {onWake && <ContextMenuItem label={tr("connected:wakeName", { name: alias })} icon={<Power size={13} />} onClick={close(onWake)} />}
      {connected && (
        <ContextMenuItem
          label={tr("connected:addProjectOnName", { name: alias })}
          icon={<PlusIcon />}
          onClick={close(onAddProject)}
        />
      )}
      {connected && onMoveAgents && (
        <ContextMenuItem
          label={tr("connected:moveAgentsToName", { name: alias })}
          icon={<MonitorUp size={13} />}
          onClick={close(onMoveAgents)}
        />
      )}
      {connected && (
        <ContextMenuItem
          label={tr("connected:pairAPhone")}
          icon={<SmartphoneIcon />}
          onClick={close(onPairPhone)}
        />
      )}
      {connected && (
        <ContextMenuItem
          label={tr("connected:settingsOnName", { name: alias })}
          icon={<SettingsIcon />}
          onClick={close(onSettings)}
        />
      )}
      {updateLabel && (
        <ContextMenuItem label={updateLabel} icon={<DownloadIcon />} onClick={close(onUpdate)} />
      )}
      {canReconnect && (
        <ContextMenuItem label={tr("connected:reconnect")} icon={<RefreshIcon />} onClick={close(onReconnect)} />
      )}
      {!connected && (
        <ContextMenuItem
          label={tr("connected:connectionSettings")}
          icon={<SettingsIcon />}
          onClick={close(onConnectionSettings)}
        />
      )}
      <ContextMenuItem label={tr("connected:rename")} icon={<PencilIcon />} onClick={close(onRename)} />
      <ContextMenuSeparator />
      <ContextMenuItem
        destructive
        label={tr("connected:disconnect")}
        icon={<XIcon />}
        onClick={close(onDisconnect)}
      />
    </ContextMenuShell>
  );
}
