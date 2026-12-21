import { useCoreText } from "../../i18n";
import type { ReactNode } from "react";
import { CircleCheck, CircleDot, Copy, GitFork, Link2, PictureInPicture2, Pin, PinOff, Sparkles, TimerOff, Users } from "lucide-react";
import { PencilIcon, XIcon } from "../icons";
import { ContextMenuItem } from "../ui/ContextMenuItem";
import { ContextMenuSeparator } from "../ui/ContextMenuSeparator";
import { ContextMenuShell } from "../ui/ContextMenuShell";
import { chordLabel } from "../../keys";
import { miniViewChordLabel } from "../../miniViewChord";
import { SplitDownIcon, SplitRightIcon } from "./icons";
import type { PaneEdge } from "../../paneMoves";

interface TabContextMenuProps {
  x: number;
  y: number;
  pinned: boolean;
  canFork: boolean;
  canForkCopy: boolean;
  canCloseOthers: boolean;
  canRestoreSessionTitle: boolean;
  canShare: boolean;
  onShare: () => void;
  // Absent where the tab has no key a link could find it by.
  onCopyLink?: () => void;
  onRename: () => void;
  onRestoreSessionTitle: () => void;
  onTogglePin: () => void;
  // Absent on a tab that ran no agent, or that shows a status now.
  onMarkUnread?: () => void;
  // Present while the tab's agent sits paused: says its work is over.
  onFinishPause?: () => void;
  onFork: () => void;
  onForkCopy: () => void;
  // "View", on an agent's tab whose conversation can be read.
  viewMenu?: ReactNode;
  // The Claude account submenu, on a Claude tab when there's more than one.
  accountMenu?: ReactNode;
  // "Continue on", where the tab's session can move to another computer.
  continueMenu?: ReactNode;
  // "Open on <phone>", where a phone is paired with the tab's computer.
  phoneMenu?: ReactNode;
  // "Continue in", the other agents the tab's conversation can move to.
  agentMenu?: ReactNode;
  // "Move to", the other projects on the tab's computer.
  moveMenu?: ReactNode;
  // Absent when the pane would be left with nothing to show.
  onMoveToNewPane?: (edge: Exclude<PaneEdge, "left">) => void;
  // Keeps the tab in a mini view, or takes it out; absent where none can show
  // (a detached window, a service log).
  onToggleMiniView?: () => void;
  miniViewKept?: boolean;
  // Set on a tab waiting for its agent before it closes: takes that back.
  onKeepOpen?: () => void;
  onCloseTab: () => void;
  onCloseOthers: () => void;
  onClose: () => void;
}

export function TabContextMenu({
  x,
  y,
  pinned,
  canFork,
  canForkCopy,
  canCloseOthers,
  canRestoreSessionTitle,
  canShare,
  onShare,
  onCopyLink,
  onRename,
  onRestoreSessionTitle,
  onTogglePin,
  onMarkUnread,
  onFinishPause,
  onFork,
  onForkCopy,
  viewMenu,
  accountMenu,
  continueMenu,
  phoneMenu,
  agentMenu,
  moveMenu,
  onMoveToNewPane,
  onToggleMiniView,
  miniViewKept = false,
  onKeepOpen,
  onCloseTab,
  onCloseOthers,
  onClose,
}: TabContextMenuProps) {
  const tr = useCoreText();
  const close = (fn: () => void) => () => {
    fn();
    onClose();
  };
  return (
    <ContextMenuShell x={x} y={y} onClose={onClose}>
      {viewMenu && (
        <>
          {viewMenu}
          <ContextMenuSeparator />
        </>
      )}
      <ContextMenuItem
        label={tr("terminal:renameMore")}
        icon={<PencilIcon />}
        onClick={close(onRename)}
      />
      {canRestoreSessionTitle && (
        <ContextMenuItem
          label={tr("terminal:useConversationTitle")}
          icon={<Sparkles size={12} />}
          onClick={close(onRestoreSessionTitle)}
        />
      )}
      <ContextMenuItem
        label={pinned ? tr("terminal:unpin") : tr("terminal:pin")}
        icon={pinned ? <PinOff size={12} /> : <Pin size={12} />}
        onClick={close(onTogglePin)}
      />
      {onMarkUnread && (
        <ContextMenuItem
          label={tr("terminal:markAsUnread")}
          icon={<CircleDot size={12} />}
          onClick={close(onMarkUnread)}
        />
      )}
      {onFinishPause && (
        <ContextMenuItem
          label={tr("terminal:finish")}
          icon={<CircleCheck size={12} />}
          onClick={close(onFinishPause)}
        />
      )}
      {canFork && (
        <ContextMenuItem
          label={tr("terminal:forkSession")}
          icon={<GitFork size={12} />}
          onClick={close(onFork)}
        />
      )}
      {canForkCopy && (
        <ContextMenuItem
          label={tr("terminal:forkIntoCopy")}
          icon={<Copy size={12} />}
          onClick={close(onForkCopy)}
        />
      )}
      {accountMenu}
      {continueMenu}
      {phoneMenu}
      {agentMenu}
      {moveMenu}
      {canShare && (
        <ContextMenuItem
          label={tr("terminal:shareTab")}
          icon={<Users size={12} />}
          onClick={close(onShare)}
        />
      )}
      {onCopyLink && (
        <ContextMenuItem
          label={tr("terminal:copyLinkToTab")}
          icon={<Link2 size={12} />}
          onClick={close(onCopyLink)}
        />
      )}
      {onToggleMiniView && (
        <ContextMenuItem
          label={miniViewKept ? tr("terminal:closeMiniView") : tr("terminal:keepInAMiniView")}
          icon={<PictureInPicture2 size={12} />}
          shortcut={miniViewChordLabel()}
          onClick={close(onToggleMiniView)}
        />
      )}
      {onMoveToNewPane && (
        <>
          <ContextMenuSeparator />
          <ContextMenuItem
            label={tr("terminal:moveToNewPaneRight")}
            icon={<SplitRightIcon />}
            onClick={close(() => onMoveToNewPane("right"))}
          />
          <ContextMenuItem
            label={tr("terminal:moveToNewPaneBelow")}
            icon={<SplitDownIcon />}
            onClick={close(() => onMoveToNewPane("bottom"))}
          />
          <ContextMenuSeparator />
        </>
      )}
      {onKeepOpen && (
        <ContextMenuItem label={tr("terminal:keepOpen")} icon={<TimerOff size={12} />} onClick={close(onKeepOpen)} />
      )}
      <ContextMenuItem
        label={tr("terminal:close")}
        icon={<XIcon />}
        shortcut={chordLabel({ key: "w", meta: true })}
        destructive
        onClick={close(onCloseTab)}
      />
      <ContextMenuItem
        label={tr("terminal:closeOtherTabs")}
        icon={<XIcon />}
        destructive
        disabled={!canCloseOthers}
        title={canCloseOthers ? undefined : tr("terminal:noOtherUnpinnedTabs")}
        onClick={close(onCloseOthers)}
      />
    </ContextMenuShell>
  );
}
