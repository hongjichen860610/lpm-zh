import { useCoreText } from "../i18n";
import { Archive, ArrowUpRight, Circle, CircleCheck, CircleDot, Copy, GitFork, Pin, PinOff, Settings2, Users } from "lucide-react";
import { ARCHIVE_AGENT_CHORD } from "../agentArchive";
import { isMovableAgent, moveAgent, movesByMemory } from "../agentMoves";
import { chordLabel } from "../keys";
import { peerSlugOf } from "../peer/markers";
import type { SidebarAgentRow } from "../sidebarAgents";
import { archiveBlocked } from "../sidebarSeenAgents";
import { XIcon } from "./icons";
import { TabContinueOnSubmenu } from "./terminal/TabContinueOnSubmenu";
import { TabMoveToSubmenu } from "./terminal/TabMoveToSubmenu";
import { ContextMenuItem } from "./ui/ContextMenuItem";
import { ContextMenuSeparator } from "./ui/ContextMenuSeparator";
import { ContextMenuShell } from "./ui/ContextMenuShell";

export type AgentTabAction = "copyAnswer" | "fork" | "share" | "pin" | "close";

interface SidebarAgentMenuProps {
  x: number;
  y: number;
  projectName: string;
  agent: SidebarAgentRow;
  onOpen: () => void;
  // Absent where the tab can't take requests; the row then only opens.
  onAction?: (action: AgentTabAction) => void;
  // Absent while the agent is still working or asking, which Archive says why.
  onArchive?: () => void;
  onMarkSeen?: () => void;
  onMarkUnread?: () => void;
  // Present while the row is paused: says its work is over.
  onFinishPause?: () => void;
  onSettings?: () => void;
  onClose: () => void;
}

// An agent row's right-click menu: its tab's own actions, without opening the
// tab first, and putting the row itself away.
export function SidebarAgentMenu({
  x,
  y,
  projectName,
  agent,
  onOpen,
  onAction,
  onArchive,
  onMarkSeen,
  onMarkUnread,
  onFinishPause,
  onSettings,
  onClose,
}: SidebarAgentMenuProps) {
  const tr = useCoreText();
  const close = (fn: () => void) => () => {
    fn();
    onClose();
  };
  const act = onAction && agent.terminalId ? (action: AgentTabAction) => close(() => onAction(action)) : null;
  const seen = agent.seenAt !== undefined;

  return (
    <ContextMenuShell x={x} y={y} minWidth={190} onClose={onClose}>
      <div className="px-3 pb-1 pt-1.5 text-[10.5px] text-[var(--text-muted)]">
        {agent.provider} · {agent.pause ? tr("terminal:state_paused") : tr("terminal:state_" + agent.state)}
        {seen && " · Seen"}
      </div>
      <ContextMenuItem label={tr("agents:openTab")} icon={<ArrowUpRight size={12} />} onClick={close(onOpen)} />
      {onFinishPause && (
        <ContextMenuItem
          label={tr("terminal:finish")}
          icon={<CircleCheck size={12} />}
          onClick={close(onFinishPause)}
        />
      )}
      {act && (
        <>
          <ContextMenuItem label={tr("agents:copyAnswer")} icon={<Copy size={12} />} onClick={act("copyAnswer")} />
          <ContextMenuItem label={tr("agents:fork")} icon={<GitFork size={12} />} onClick={act("fork")} />
          {!peerSlugOf(projectName) && (
            <ContextMenuItem label={tr("agents:share")} icon={<Users size={12} />} onClick={act("share")} />
          )}
          {agent.terminalId && (
            <TabMoveToSubmenu projectName={projectName} terminalId={agent.terminalId} onClose={onClose} />
          )}
          {agent.terminalId && isMovableAgent(agent.key) && (
            <TabContinueOnSubmenu
              projectName={projectName}
              byMemory={movesByMemory(agent.key)}
              onPick={(target) => void moveAgent(projectName, agent.terminalId!, target.slug)}
              onClose={onClose}
            />
          )}
          {agent.pinned !== undefined && (
            <ContextMenuItem
              label={agent.pinned ? tr("agents:unpin") : tr("agents:pin")}
              icon={agent.pinned ? <PinOff size={12} /> : <Pin size={12} />}
              onClick={act("pin")}
            />
          )}
        </>
      )}
      <ContextMenuSeparator />
      {onMarkUnread && (
        <ContextMenuItem label={tr("agents:unread")} icon={<CircleDot size={12} />} onClick={close(onMarkUnread)} />
      )}
      {onMarkSeen && <ContextMenuItem label={tr("agents:seen")} icon={<Circle size={12} />} onClick={close(onMarkSeen)} />}
      <ContextMenuItem
        label={tr("agents:archive")}
        description={onArchive ? undefined : archiveBlocked(agent)}
        icon={<Archive size={12} />}
        shortcut={chordLabel(ARCHIVE_AGENT_CHORD)}
        disabled={!onArchive}
        onClick={close(() => onArchive?.())}
      />
      {onSettings && (
        <ContextMenuItem label={tr("agents:settings")} icon={<Settings2 size={12} />} onClick={close(onSettings)} />
      )}
      {act && (
        <>
          <ContextMenuSeparator />
          <ContextMenuItem label={tr("agents:closeTab")} icon={<XIcon />} onClick={act("close")} />
        </>
      )}
    </ContextMenuShell>
  );
}
