import { useCoreText } from "../i18n";
import { Columns2, FolderSync, Globe, SlidersHorizontal } from "lucide-react";
import {
  BrainIcon,
  CheckSquareIcon,
  DetachIcon,
  FileIcon,
  HardDriveIcon,
  MessageIcon,
  MoreHorizontalIcon,
  SettingsIcon,
  SparkleIcon,
} from "./icons";
import { ClaudeAccountSubmenu, type ClaudeOwnChoice } from "./ClaudeAccountSubmenu";
import { BetaBadge } from "./ui/BetaBadge";
import { ContextMenuItem } from "./ui/ContextMenuItem";
import { ContextMenuSeparator } from "./ui/ContextMenuSeparator";
import { ContextMenuSubmenu } from "./ui/ContextMenuSubmenu";
import type { ClaudeAccountChoice } from "../types";
import type { SideBySideMenuItem } from "../hooks/useSideBySideMenu";
import { chordLabel } from "../keys";
import { openRowLayoutDialog } from "../store/rowLayoutDialog";

export interface ProjectMoreSubmenuProps {
  projectName: string;
  // An SSH project (root lives on an SSH host).
  sshRemote: boolean;
  isDuplicate: boolean;
  isDetached: boolean;
  canSelect: boolean;
  removeDisabled: boolean;
  sideBySideItems: SideBySideMenuItem[];
  // The project's own Claude account choice (and its parent's), and the ways
  // to change it.
  claudeChoice?: ClaudeOwnChoice;
  parentClaudeChoice?: ClaudeOwnChoice;
  onPickClaudeAccount: (choice: ClaudeAccountChoice) => void;
  onChooseClaudeAccounts: () => void;
  onManageClaudeAccounts: () => void;
  onEditConfig: () => void;
  onOpenNotes: () => void;
  onOpenAI: () => void;
  onOpenMemory: () => void;
  // Omitted for a project whose agents browse on another computer.
  onOpenSites?: () => void;
  // Omitted unless another connected computer holds the same project.
  onSyncIgnored?: () => void;
  onDetach: () => void;
  onAttach: () => void;
  onSelect: () => void;
  onRemoveFromDisk?: () => void;
  onClose: () => void;
}

export function ProjectMoreSubmenu({
  projectName,
  sshRemote,
  isDuplicate,
  isDetached,
  canSelect,
  removeDisabled,
  sideBySideItems,
  claudeChoice,
  parentClaudeChoice,
  onPickClaudeAccount,
  onChooseClaudeAccounts,
  onManageClaudeAccounts,
  onEditConfig,
  onOpenNotes,
  onOpenAI,
  onOpenMemory,
  onOpenSites,
  onSyncIgnored,
  onDetach,
  onAttach,
  onSelect,
  onRemoveFromDisk,
  onClose,
}: ProjectMoreSubmenuProps) {
  const tr = useCoreText();
  const close = (fn: () => void) => () => {
    fn();
    onClose();
  };

  return (
    <ContextMenuSubmenu label={tr("projects:more")} icon={<MoreHorizontalIcon />}>
      {sideBySideItems.map((item) => (
        <ContextMenuItem
          key={item.label}
          label={item.label}
          icon={<Columns2 size={14} />}
          onClick={close(item.onClick)}
        />
      ))}
      <ContextMenuItem
        label={isDetached ? tr("projects:attach") : tr("projects:detach")}
        icon={<DetachIcon />}
        onClick={close(isDetached ? onAttach : onDetach)}
      />
      <ContextMenuItem
        label={tr("projects:custom")}
        icon={<SlidersHorizontal size={14} />}
        onClick={close(openRowLayoutDialog)}
      />
      <ContextMenuSeparator />
      {!sshRemote && (
        <ClaudeAccountSubmenu
          projectName={projectName}
          own={claudeChoice}
          isCopy={isDuplicate}
          parent={parentClaudeChoice}
          onPick={onPickClaudeAccount}
          onChooseList={onChooseClaudeAccounts}
          onManage={onManageClaudeAccounts}
          onClose={onClose}
        />
      )}
      {onOpenSites && (
        <ContextMenuItem label={tr("projects:browser")} icon={<Globe size={14} />} trailing={<BetaBadge />} onClick={close(onOpenSites)} />
      )}
      <ContextMenuSubmenu label={tr("projects:files")} icon={<FileIcon size={14} />}>
        <ContextMenuItem label={tr("projects:edit")} icon={<SettingsIcon />} shortcut={chordLabel({ key: "e", meta: true })} onClick={close(onEditConfig)} />
        <ContextMenuItem label={tr("projects:notes")} icon={<MessageIcon />} shortcut={chordLabel({ key: "n", meta: true, shift: true })} onClick={close(onOpenNotes)} />
        <ContextMenuItem label={tr("services:aiInstructions")} icon={<SparkleIcon />} onClick={close(onOpenAI)} />
        {!sshRemote && (
          <ContextMenuItem label={tr("projects:memory")} icon={<BrainIcon />} shortcut={chordLabel({ key: "m", meta: true, shift: true })} onClick={close(onOpenMemory)} />
        )}
      </ContextMenuSubmenu>
      {(onSyncIgnored || canSelect) && <ContextMenuSeparator />}
      {onSyncIgnored && (
        <ContextMenuItem label={tr("projects:sync")} icon={<FolderSync size={14} />} onClick={close(onSyncIgnored)} />
      )}
      {canSelect && <ContextMenuItem label={tr("projects:select")} icon={<CheckSquareIcon />} onClick={close(onSelect)} />}
      {onRemoveFromDisk && (
        <>
          <ContextMenuSeparator />
          <ContextMenuItem
            destructive
            label={tr("projects:removeDisk")}
            icon={<HardDriveIcon />}
            onClick={close(onRemoveFromDisk)}
            disabled={removeDisabled}
          />
        </>
      )}
    </ContextMenuSubmenu>
  );
}
