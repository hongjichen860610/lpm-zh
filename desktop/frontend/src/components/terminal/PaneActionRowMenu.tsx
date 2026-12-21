import { useCoreText } from "../../i18n";
import { MoreHorizontalIcon, PanelTopIcon, UndoIcon } from "../icons";
import { ContextMenuItem } from "../ui/ContextMenuItem";
import { ContextMenuSeparator } from "../ui/ContextMenuSeparator";
import { ContextMenuShell } from "../ui/ContextMenuShell";

interface PaneActionRowMenuProps {
  x: number;
  y: number;
  label: string;
  onToolbar: boolean;
  isDefault: boolean;
  onMove: () => void;
  onReset: () => void;
  onClose: () => void;
}

// Right-click on a pane action, wherever it lives: send it across, or put the
// whole header back the way it ships.
export function PaneActionRowMenu({
  x,
  y,
  label,
  onToolbar,
  isDefault,
  onMove,
  onReset,
  onClose,
}: PaneActionRowMenuProps) {
  const tr = useCoreText();
  return (
    <ContextMenuShell x={x} y={y} minWidth={180} onClose={onClose}>
      <ContextMenuItem
        label={onToolbar ? tr("terminal:moveMenu") : tr("terminal:showAsAButton")}
        icon={onToolbar ? <MoreHorizontalIcon /> : <PanelTopIcon />}
        title={
          onToolbar
            ? tr("terminal:putBack", { label })
            : tr("terminal:ownHeader", { label })
        }
        onClick={() => {
          onClose();
          onMove();
        }}
      />
      <ContextMenuSeparator />
      <ContextMenuItem
        label={tr("terminal:resetToDefault")}
        icon={<UndoIcon />}
        disabled={isDefault}
        title={
          isDefault
            ? tr("terminal:defaultHeader")
            : tr("terminal:putEveryActionBackWhereItStarted")
        }
        onClick={() => {
          onClose();
          onReset();
        }}
      />
    </ContextMenuShell>
  );
}
