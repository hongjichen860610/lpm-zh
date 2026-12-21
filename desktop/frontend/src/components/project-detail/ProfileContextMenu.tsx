import { useCoreText } from "../../i18n";
import { PencilIcon, TrashIcon } from "../icons";
import { ContextMenuItem } from "../ui/ContextMenuItem";
import { ContextMenuShell } from "../ui/ContextMenuShell";

interface ProfileContextMenuProps {
  x: number;
  y: number;
  onEdit: () => void;
  onDelete: () => void;
  onClose: () => void;
}

export function ProfileContextMenu({ x, y, onEdit, onDelete, onClose }: ProfileContextMenuProps) {
  const tr = useCoreText();
  return (
    <ContextMenuShell x={x} y={y} onClose={onClose}>
      <ContextMenuItem
        label={tr("services:editProfile")}
        icon={<PencilIcon />}
        onClick={() => {
          onEdit();
          onClose();
        }}
      />
      <ContextMenuItem
        destructive
        label={tr("services:deleteProfile")}
        icon={<TrashIcon />}
        onClick={() => {
          onDelete();
          onClose();
        }}
      />
    </ContextMenuShell>
  );
}
