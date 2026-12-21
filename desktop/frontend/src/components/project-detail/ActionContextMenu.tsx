import { useCoreText } from "../../i18n";
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  LayersIcon,
  MoveIcon,
  PanelBottomIcon,
  PanelTopIcon,
  PencilIcon,
  PlusIcon,
  TrashIcon,
} from "../icons";
import type { ReactNode } from "react";
import { ContextMenuItem } from "../ui/ContextMenuItem";
import { ContextMenuSeparator } from "../ui/ContextMenuSeparator";
import { ContextMenuShell } from "../ui/ContextMenuShell";
import { ContextMenuSubmenu } from "../ui/ContextMenuSubmenu";
import { type ZoneDisplay, type ZoneInfo, zoneDisplayOf } from "../../types";
import type { ActionGroup } from "../actionsDndLayout";

// A zone, or one layer of a zone, the button can move into.
export interface ZoneTarget {
  group: ActionGroup;
  label: string;
  row: ZoneDisplay;
}

interface ActionContextMenuProps {
  x: number;
  y: number;
  currentGroup: ActionGroup | null;
  canMoveLeft: boolean;
  canMoveRight: boolean;
  onMoveTo: (group: ActionGroup) => void;
  onMoveLeft: () => void;
  onMoveRight: () => void;
  // Set when the button sits in a zone. A full zone leaves almost none of its
  // frame to right-click, so its menu opens from here too.
  zone?: ZoneInfo;
  onZoneMenu: (zone: ZoneInfo) => void;
  // The zones and layers the button can move into, its own list left out.
  zoneTargets?: ZoneTarget[];
  // Set when the button can start a zone of its own; the item quotes its label.
  actionLabel?: string;
  onNewZone?: () => void;
  onEdit: () => void;
  canUngroup: boolean;
  onUngroup: () => void;
  onDelete: () => void;
  onClose: () => void;
  // What comes first: Run after, or what the button waits for.
  runAfter?: ReactNode;
}

export function ActionContextMenu({
  x,
  y,
  currentGroup,
  canMoveLeft,
  canMoveRight,
  onMoveTo,
  onMoveLeft,
  onMoveRight,
  zone,
  onZoneMenu,
  zoneTargets = [],
  actionLabel,
  onNewZone,
  onEdit,
  canUngroup,
  onUngroup,
  onDelete,
  onClose,
  runAfter,
}: ActionContextMenuProps) {
  const tr = useCoreText();
  const close = (fn: () => void) => () => {
    fn();
    onClose();
  };
  return (
    <ContextMenuShell x={x} y={y} onClose={onClose}>
      {runAfter}
      <ContextMenuItem label={tr("services:editAction")} icon={<PencilIcon />} onClick={close(onEdit)} />
      <ContextMenuSubmenu label={tr("services:move")} icon={<MoveIcon />}>
        <ContextMenuItem
          label={tr("services:toHeader")}
          icon={<ChevronUpIcon />}
          disabled={currentGroup === "header"}
          onClick={close(() => onMoveTo("header"))}
        />
        <ContextMenuItem
          label={tr("services:toFooter")}
          icon={<ChevronDownIcon />}
          disabled={currentGroup === "footer"}
          onClick={close(() => onMoveTo("footer"))}
        />
        <ContextMenuSeparator />
        <ContextMenuItem
          label={tr("services:left")}
          icon={<ChevronLeftIcon />}
          disabled={!canMoveLeft}
          onClick={close(onMoveLeft)}
        />
        <ContextMenuItem
          label={tr("services:right")}
          icon={<ChevronRightIcon />}
          disabled={!canMoveRight}
          onClick={close(onMoveRight)}
        />
        {(onNewZone || zoneTargets.length > 0) && <ContextMenuSeparator />}
        {onNewZone && (
          <ContextMenuItem label={tr("services:newZoneWith", { actionLabel })} icon={<PlusIcon />} onClick={close(onNewZone)} />
        )}
        {zoneTargets.map((target) => (
          <ContextMenuItem
            key={target.group}
            label={tr("services:intoZone", { label: target.label })}
            icon={target.row === "footer" ? <PanelBottomIcon /> : <PanelTopIcon />}
            onClick={close(() => onMoveTo(target.group))}
          />
        ))}
      </ContextMenuSubmenu>
      {zone && (
        <ContextMenuItem
          label={tr("services:zoneAction", { label: zone.label })}
          icon={zoneDisplayOf(zone) === "footer" ? <PanelBottomIcon /> : <PanelTopIcon />}
          onClick={close(() => onZoneMenu(zone))}
        />
      )}
      {canUngroup && (
        <ContextMenuItem label={tr("services:ungroup")} icon={<LayersIcon />} onClick={close(onUngroup)} />
      )}
      <ContextMenuItem
        destructive
        label={tr("services:deleteAction")}
        icon={<TrashIcon />}
        onClick={close(onDelete)}
      />
    </ContextMenuShell>
  );
}
