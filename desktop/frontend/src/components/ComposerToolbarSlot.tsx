import { useCoreText } from "../i18n";
import { useState, type ReactNode } from "react";
import type { ComposerToolId } from "../composerTools";
import { ComposerToolRowMenu } from "./ComposerToolRowMenu";

interface ComposerToolbarSlotProps {
  id: ComposerToolId;
  isDefault: boolean;
  onMove: () => void;
  onReset: () => void;
  children: ReactNode;
}

// One tool given its own button in the terminal input's row. Right-click
// sends it back into the More menu.
export function ComposerToolbarSlot({ id, isDefault, onMove, onReset, children }: ComposerToolbarSlotProps) {
  const tr = useCoreText();
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  return (
    <span
      className={id === "model" ? "inline-flex min-w-0" : "inline-flex"}
      onContextMenu={(e) => {
        e.preventDefault();
        setMenu({ x: e.clientX, y: e.clientY });
      }}
    >
      {children}
      {menu && (
        <ComposerToolRowMenu
          x={menu.x}
          y={menu.y}
          label={tr("terminal:tool_" + id)}
          inToolbar
          isDefault={isDefault}
          onMove={onMove}
          onReset={onReset}
          onClose={() => setMenu(null)}
        />
      )}
    </span>
  );
}
