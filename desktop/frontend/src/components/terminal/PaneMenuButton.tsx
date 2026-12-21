import { useCoreText } from "../../i18n";
import { useRef, useState, type ReactNode } from "react";
import { Pin } from "lucide-react";
import type { PaneActionId } from "../../paneActions";
import { MoreHorizontalIcon, UndoIcon } from "../icons";
import { ContextMenuItem } from "../ui/ContextMenuItem";
import { ContextMenuSeparator } from "../ui/ContextMenuSeparator";
import { ContextMenuShell } from "../ui/ContextMenuShell";
import { Tooltip } from "../ui/Tooltip";
import { IconBtn } from "./IconBtn";
import { PaneActionRowMenu } from "./PaneActionRowMenu";
import { PANE_ACTION_META } from "./paneActionMeta";

interface PaneMenuButtonProps {
  actions: PaneActionId[];
  /** What waits behind an action, shown at its row's end. */
  badges?: Partial<Record<PaneActionId, ReactNode>>;
  isDefault: boolean;
  onRun: (id: PaneActionId) => void;
  onMove: (id: PaneActionId) => void;
  onReset: () => void;
}

interface RowMenu {
  id: PaneActionId;
  x: number;
  y: number;
}

// The pane's "more" menu: the actions not given a toolbar button. It sits in
// the header's right-hand group, so the menu hangs from its right edge. Each
// row's pin (or a right-click on it) gives the action a button of its own.
export function PaneMenuButton({ actions, badges, isDefault, onRun, onMove, onReset }: PaneMenuButtonProps) {
  const tr = useCoreText();
  const ref = useRef<HTMLSpanElement>(null);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [rowMenu, setRowMenu] = useState<RowMenu | null>(null);

  const toggleMenu = () => {
    if (menu) {
      setMenu(null);
      return;
    }
    const r = ref.current?.getBoundingClientRect();
    if (r) setMenu({ x: r.right, y: r.bottom + 4 });
  };

  const pick = (action: () => void) => () => {
    action();
    setMenu(null);
  };

  return (
    // The mousedown must not reach the menu's outside-click listener, or a
    // click on the open button would close and reopen it.
    <span ref={ref} className="inline-flex" onMouseDown={(e) => e.stopPropagation()}>
      <Tooltip content={tr("terminal:moreOptions")} side="bottom" align="end" disabled={!!menu}>
        <IconBtn onClick={toggleMenu} ariaLabel={tr("terminal:moreOptions")} active={!!menu}>
          <MoreHorizontalIcon />
        </IconBtn>
      </Tooltip>
      {menu && (
        <ContextMenuShell x={menu.x} y={menu.y} align="end" minWidth={180} onClose={() => setMenu(null)}>
          {actions.map((id) => (
            <div
              key={id}
              onContextMenu={(e) => {
                e.preventDefault();
                setMenu(null);
                setRowMenu({ id, x: e.clientX, y: e.clientY });
              }}
            >
              <ContextMenuItem
                label={tr("terminal:pane_" + id)}
                icon={PANE_ACTION_META[id].icon}
                shortcut={PANE_ACTION_META[id].shortcut}
                trailing={badges?.[id]}
                onClick={pick(() => onRun(id))}
                trailingAction={{
                  label: tr("terminal:showAsAButton"),
                  icon: <Pin size={12} strokeWidth={1.75} />,
                  onClick: pick(() => onMove(id)),
                }}
              />
            </div>
          ))}
          {!isDefault && (
            <>
              <ContextMenuSeparator />
              <ContextMenuItem
                label={tr("terminal:resetToDefault")}
                icon={<UndoIcon />}
                title={tr("terminal:putEveryActionBackWhereItStarted")}
                onClick={pick(onReset)}
              />
            </>
          )}
        </ContextMenuShell>
      )}
      {rowMenu && (
        <PaneActionRowMenu
          x={rowMenu.x}
          y={rowMenu.y}
          label={tr("terminal:pane_" + rowMenu.id)}
          onToolbar={false}
          isDefault={isDefault}
          onMove={() => onMove(rowMenu.id)}
          onReset={onReset}
          onClose={() => setRowMenu(null)}
        />
      )}
    </span>
  );
}
