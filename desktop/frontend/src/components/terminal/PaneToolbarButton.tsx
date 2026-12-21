import { useCoreText } from "../../i18n";
import { useState } from "react";
import type { PaneActionId } from "../../paneActions";
import { Tooltip } from "../ui/Tooltip";
import { IconBtn } from "./IconBtn";
import { PaneActionRowMenu } from "./PaneActionRowMenu";
import { PANE_ACTION_META } from "./paneActionMeta";

interface PaneToolbarButtonProps {
  id: PaneActionId;
  active: boolean;
  isDefault: boolean;
  onRun: () => void;
  onMove: () => void;
  onReset: () => void;
}

// One pane action given its own seat in the header. Right-click sends it back
// to the menu.
export function PaneToolbarButton({
  id,
  active,
  isDefault,
  onRun,
  onMove,
  onReset,
}: PaneToolbarButtonProps) {
  const tr = useCoreText();
  const meta = PANE_ACTION_META[id];
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  return (
    <span
      className="inline-flex"
      onContextMenu={(e) => {
        e.preventDefault();
        setMenu({ x: e.clientX, y: e.clientY });
      }}
    >
      <Tooltip
        content={
          <span className="flex flex-col items-end gap-0.5">
            <span>
              {tr("terminal:pane_" + id)}
              {meta.shortcut && <span className="ml-1 opacity-70">{meta.shortcut}</span>}
            </span>
            <span className="text-[10px] opacity-70">{tr("terminal:rightClickToMoveItBackTo")}</span>
          </span>
        }
        side="bottom"
        align="end"
        disabled={!!menu}
      >
        <IconBtn onClick={onRun} ariaLabel={tr("terminal:pane_" + id)} active={active}>
          {meta.icon}
        </IconBtn>
      </Tooltip>
      {menu && (
        <PaneActionRowMenu
          x={menu.x}
          y={menu.y}
          label={tr("terminal:pane_" + id)}
          onToolbar
          isDefault={isDefault}
          onMove={onMove}
          onReset={onReset}
          onClose={() => setMenu(null)}
        />
      )}
    </span>
  );
}
