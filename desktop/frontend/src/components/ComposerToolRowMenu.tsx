import { useCoreText } from "../i18n";
import { MoreHorizontalIcon, PanelBottomIcon, UndoIcon } from "./icons";
import { ContextMenuItem } from "./ui/ContextMenuItem";
import { ContextMenuSeparator } from "./ui/ContextMenuSeparator";
import { ContextMenuShell } from "./ui/ContextMenuShell";

interface ComposerToolRowMenuProps {
  x: number;
  y: number;
  label: string;
  inToolbar: boolean;
  isDefault: boolean;
  onMove: () => void;
  onReset: () => void;
  onClose: () => void;
}

// Right-click on a tool of the terminal input, wherever it lives: send it
// across, or put the whole button row back the way it ships.
export function ComposerToolRowMenu({
  x,
  y,
  label,
  inToolbar,
  isDefault,
  onMove,
  onReset,
  onClose,
}: ComposerToolRowMenuProps) {
  const tr = useCoreText();
  return (
    <ContextMenuShell x={x} y={y} minWidth={200} onClose={onClose}>
      <ContextMenuItem
        label={inToolbar ? tr("terminal:moveMore") : tr("terminal:showAsAButton")}
        icon={inToolbar ? <MoreHorizontalIcon /> : <PanelBottomIcon />}
        title={
          inToolbar
            ? tr("terminal:putInMore", { label })
            : tr("terminal:ownBtn", { label })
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
            ? tr("terminal:alreadyDefault")
            : tr("terminal:putEveryButtonBackWhereItStarted")
        }
        onClick={() => {
          onClose();
          onReset();
        }}
      />
    </ContextMenuShell>
  );
}
