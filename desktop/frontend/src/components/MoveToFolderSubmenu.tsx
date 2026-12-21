import { useCoreText } from "../i18n";
import { FolderIcon } from "./icons";
import { ContextMenuSubmenu } from "./ui/ContextMenuSubmenu";
import { MoveToFolderItems, type MoveToFolderItemsProps } from "./MoveToFolderItems";

interface MoveToFolderSubmenuProps extends MoveToFolderItemsProps {
  // Disable the whole submenu (e.g. nothing selected / busy).
  disabled?: boolean;
}

export function MoveToFolderSubmenu({ disabled, ...items }: MoveToFolderSubmenuProps) {
  const tr = useCoreText();
  return (
    <ContextMenuSubmenu label={tr("workspace:moveToFolder")} icon={<FolderIcon />} disabled={disabled}>
      <MoveToFolderItems {...items} />
    </ContextMenuSubmenu>
  );
}
