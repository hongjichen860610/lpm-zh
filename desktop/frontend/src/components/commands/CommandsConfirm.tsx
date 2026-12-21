import { i18n, useCoreText } from "../../i18n";
import type { CommandRef, CommandScope } from "../../lpmCommands";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import { folderLabel } from "./commandFolders";

export type Confirm =
  | { kind: "discard"; then: () => void }
  | { kind: "delete"; targets: CommandRef[] }
  | { kind: "folder"; scope: CommandScope; name: string; count: number };

interface CommandsConfirmProps {
  confirm: Confirm | null;
  onCancel: () => void;
  onConfirm: (confirm: Confirm) => void;
}

function title(c: Confirm): string {
  if (c.kind === "discard") return i18n.t("workspace:discardYourChanges");
  if (c.kind === "folder") return i18n.t("workspace:deleteTheNameFolder", { name: folderLabel(c.name) });
  return c.targets.length === 1 ? i18n.t("workspace:deleteName", { name: c.targets[0].name }) : i18n.t("workspace:deleteTotalSkillsAlt", { total: c.targets.length });
}

function body(c: Confirm): string {
  if (c.kind === "discard") return i18n.t("workspace:theSkillYouReEditingHasChanges");
  if (c.kind === "folder") return c.count > 0 ? i18n.t("workspace:whatSInsideMovesUpALevelAlt") : i18n.t("workspace:itSEmpty");
  return c.targets.length === 1 ? i18n.t("workspace:itsFileIsDeleted") : i18n.t("workspace:theirFilesAreDeleted");
}

// What the Skills tab asks before it drops unsaved changes or deletes anything.
export function CommandsConfirm({ confirm, onCancel, onConfirm }: CommandsConfirmProps) {
  const tr = useCoreText();
  return (
    <ConfirmDialog
      open={confirm !== null}
      title={confirm ? title(confirm) : ""}
      body={confirm ? body(confirm) : ""}
      confirmLabel={confirm?.kind === "discard" ? tr("workspace:discard") : tr("workspace:delete")}
      variant="destructive"
      onCancel={onCancel}
      onConfirm={() => confirm && onConfirm(confirm)}
    />
  );
}
