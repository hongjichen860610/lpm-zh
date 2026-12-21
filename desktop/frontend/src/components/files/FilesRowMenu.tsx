import { i18n, useCoreText } from "../../i18n";
import { trashName } from "../../platform";
import { DownloadIcon, TrashIcon, UndoIcon } from "../icons";
import { ContextMenuItem } from "../ui/ContextMenuItem";
import { ContextMenuSeparator } from "../ui/ContextMenuSeparator";
import { ContextMenuShell } from "../ui/ContextMenuShell";
import { FILE_CHORDS, copyAbsolutePath, copyText, revealInFinder } from "./fileActions";
import { FilesOpenWithSubmenu } from "./FilesOpenWithSubmenu";
import type { RowTarget } from "./FilesRow";
import { mentionInAgent, mentionTarget } from "./mentionInAgent";
import { folderFor } from "./treeEdits";
import type { TreeEdits } from "./useTreeEdits";
import { revealLabel } from "../../machineWords";
import { FilesSyncItems } from "../ignored/FilesSyncItems";

const NO_TERMINAL = () => i18n.t("workspace:openATerminalInThisProjectTo");

interface FilesRowMenuProps {
  target: RowTarget;
  absPath: string;
  projectName: string;
  onOpen: () => void;
  // Left out where the tree can't be changed, as in the commit review.
  edits?: TreeEdits;
  // Given only when the row holds uncommitted changes.
  onDiscard?: () => void;
  // Given only for a file on another computer.
  onDownload?: () => void;
  // The row is ignored by git, or inside a folder that is.
  ignored?: boolean;
  onClose: () => void;
}

export function FilesRowMenu({
  target,
  absPath,
  projectName,
  onOpen,
  edits,
  onDiscard,
  onDownload,
  ignored = false,
  onClose,
}: FilesRowMenuProps) {
  const tr = useCoreText();
  const run = (action: () => void) => () => {
    action();
    onClose();
  };
  const blocked = edits?.blocked ?? undefined;
  const terminal = mentionTarget(projectName);
  return (
    <ContextMenuShell x={target.x} y={target.y} minWidth={200} onClose={onClose}>
      <ContextMenuItem label={target.isDir ? tr("workspace:openFolder") : tr("workspace:openAlt")} onClick={run(onOpen)} />
      {!target.isDir && <FilesOpenWithSubmenu absPath={absPath} onClose={onClose} />}
      <ContextMenuItem
        label={tr("workspace:mentionInAgent")}
        disabled={!terminal}
        title={terminal ? tr("workspace:addPathToAgentSInput", { path: target.path, agent: terminal.label || tr("workspace:theAgent") }) : NO_TERMINAL()}
        onClick={run(() => terminal && mentionInAgent(projectName, terminal, target.path))}
      />
      {onDownload && <ContextMenuItem label={tr("workspace:download")} icon={<DownloadIcon />} onClick={run(onDownload)} />}
      {edits && (
        <>
          <ContextMenuSeparator />
          <ContextMenuItem
            label={tr("workspace:newFileAlt")}
            disabled={!!blocked}
            title={blocked}
            onClick={run(() => edits.create(folderFor(target), false))}
          />
          <ContextMenuItem
            label={tr("workspace:newFolderAlt")}
            disabled={!!blocked}
            title={blocked}
            onClick={run(() => edits.create(folderFor(target), true))}
          />
          <ContextMenuItem
            label={tr("workspace:renameAlt")}
            disabled={!!blocked}
            title={blocked}
            onClick={run(() => edits.rename(target))}
          />
          <ContextMenuItem
            label={tr("workspace:moveToTrash", { trash: trashName() })}
            icon={<TrashIcon />}
            shortcut={FILE_CHORDS.trash}
            disabled={!!blocked}
            title={blocked}
            onClick={run(() => edits.trash(target))}
          />
        </>
      )}
      <FilesSyncItems
        projectName={projectName}
        path={target.path}
        isDir={target.isDir}
        ignored={ignored}
        onClose={onClose}
      />
      <ContextMenuSeparator />
      <ContextMenuItem
        label={tr("workspace:copyPath")}
        shortcut={FILE_CHORDS.copyPath}
        onClick={run(() => void copyAbsolutePath(absPath))}
      />
      <ContextMenuItem
        label={tr("workspace:copyRelativePath")}
        shortcut={FILE_CHORDS.copyRelativePath}
        onClick={run(() => void copyText(target.path))}
      />
      <ContextMenuItem
        label={revealLabel()}
        shortcut={FILE_CHORDS.reveal}
        onClick={run(() => void revealInFinder(absPath))}
      />
      {onDiscard && (
        <>
          <ContextMenuSeparator />
          <ContextMenuItem
            label={target.isDir ? tr("workspace:discardChangesInFolder") : tr("workspace:discardChanges")}
            icon={<UndoIcon />}
            destructive
            onClick={run(onDiscard)}
          />
        </>
      )}
    </ContextMenuShell>
  );
}
