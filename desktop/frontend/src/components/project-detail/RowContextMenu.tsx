import { i18n } from "../../i18n";
import type { ZoneDisplay } from "../../types";
import { PanelBottomIcon, PanelTopIcon, PlusIcon } from "../icons";
import { ContextMenuItem } from "../ui/ContextMenuItem";
import { ContextMenuShell } from "../ui/ContextMenuShell";

interface RowContextMenuProps {
  x: number;
  y: number;
  row: ZoneDisplay;
  onNewAction: () => void;
  onCreateZone: () => void;
  onClose: () => void;
}

export function RowContextMenu({ x, y, row, onNewAction, onCreateZone, onClose }: RowContextMenuProps) {
  const close = (fn: () => void) => () => {
    fn();
    onClose();
  };
  return (
    <ContextMenuShell x={x} y={y} onClose={onClose}>
      <ContextMenuItem label={i18n.t("services:newAction")} icon={<PlusIcon />} onClick={close(onNewAction)} />
      <ContextMenuItem
        label={i18n.t("interface:createZone")}
        icon={row === "footer" ? <PanelBottomIcon /> : <PanelTopIcon />}
        onClick={close(onCreateZone)}
      />
    </ContextMenuShell>
  );
}
