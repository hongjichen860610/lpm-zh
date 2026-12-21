import { useCoreText } from "../i18n";
import { FolderIcon } from "./icons";
import { ContextMenuItem } from "./ui/ContextMenuItem";
import { ContextMenuSeparator } from "./ui/ContextMenuSeparator";
import type { ProjectGroup } from "../types";

export interface MoveToFolderItemsProps {
  groups: ProjectGroup[];
  // The folder a target already lives in, disabled in the list (single project).
  disabledGroupId?: string | null;
  // Whether to offer "Move out of folder".
  showRemove: boolean;
  onMoveToGroup: (groupId: string | null) => void;
  onCreateGroupWith: () => void;
  onClose: () => void;
}

export function MoveToFolderItems({
  groups,
  disabledGroupId,
  showRemove,
  onMoveToGroup,
  onCreateGroupWith,
  onClose,
}: MoveToFolderItemsProps) {
  const tr = useCoreText();
  const close = (fn: () => void) => () => {
    fn();
    onClose();
  };
  return (
    <>
      <ContextMenuItem label={tr("workspace:newFolderAlt")} icon={<FolderIcon />} onClick={close(onCreateGroupWith)} />
      {(groups.length > 0 || showRemove) && <ContextMenuSeparator />}
      {groups.map((g) => (
        <ContextMenuItem
          key={g.id}
          label={g.name}
          disabled={disabledGroupId != null && g.id === disabledGroupId}
          onClick={close(() => onMoveToGroup(g.id))}
        />
      ))}
      {showRemove && (
        <ContextMenuItem label={tr("interface:moveOutOfFolder")} onClick={close(() => onMoveToGroup(null))} />
      )}
    </>
  );
}
