import { useCoreText } from "../i18n";
import { MoreHorizontalIcon, SidebarIcon, UndoIcon } from "./icons";
import { ContextMenuItem } from "./ui/ContextMenuItem";
import { ContextMenuSeparator } from "./ui/ContextMenuSeparator";
import { ContextMenuShell } from "./ui/ContextMenuShell";

interface SidebarNavRowMenuProps {
  x: number;
  y: number;
  label: string;
  inSidebar: boolean;
  isDefault: boolean;
  onMove: () => void;
  onReset: () => void;
  onClose: () => void;
}

export function SidebarNavRowMenu({
  x,
  y,
  label,
  inSidebar,
  isDefault,
  onMove,
  onReset,
  onClose,
}: SidebarNavRowMenuProps) {
  const tr = useCoreText();
  return (
    <ContextMenuShell x={x} y={y} minWidth={180} onClose={onClose}>
      <ContextMenuItem
        label={inSidebar ? tr("navigation:toMenu") : tr("navigation:toSidebar")}
        icon={inSidebar ? <MoreHorizontalIcon /> : <SidebarIcon />}
        title={
          inSidebar
            ? `Tuck ${label} back into the More menu`
            : `Give ${label} its own row in the sidebar`
        }
        onClick={() => {
          onClose();
          onMove();
        }}
      />
      <ContextMenuSeparator />
      <ContextMenuItem
        label={tr("navigation:reset")}
        icon={<UndoIcon />}
        disabled={isDefault}
        title={
          isDefault
            ? tr("navigation:default")
            : tr("navigation:restore")
        }
        onClick={() => {
          onClose();
          onReset();
        }}
      />
    </ContextMenuShell>
  );
}
