import { i18n, useCoreText } from "../../i18n";
import type { McpServerRow } from "../../mcpServers";
import { ConfirmDialog } from "../ui/ConfirmDialog";

export type McpConfirmState =
  | { kind: "discard"; then: () => void }
  | { kind: "remove"; row: McpServerRow }
  | { kind: "secret"; keys: string[]; then: () => void };

interface McpConfirmProps {
  confirm: McpConfirmState | null;
  onCancel: () => void;
  onConfirm: (c: McpConfirmState) => void;
}

function title(c: McpConfirmState): string {
  if (c.kind === "discard") return i18n.t("workspace:discardYourChanges");
  if (c.kind === "remove") return i18n.t("workspace:removeName", { name: c.row.name });
  return i18n.t("workspace:saveASecretInTheProjectS");
}

function body(c: McpConfirmState): string {
  if (c.kind === "discard") return i18n.t("workspace:theServerYouReEditingHasChanges");
  if (c.kind === "remove") {
    const files = c.row.sources.length === 1 ? i18n.t("workspace:itsFile") : i18n.t("workspace:theTotalFilesItSIn", { total: c.row.sources.length });
    return i18n.t("workspace:itSTakenOutOfFilesAgents", { files });
  }
  return i18n.t("workspace:keysWillBeWrittenAsPlainText", { keys: c.keys.join(", ") });
}

// What the MCP servers view asks before it drops unsaved changes, removes a
// server, or writes a secret into a file that's usually committed.
export function McpConfirm({ confirm, onCancel, onConfirm }: McpConfirmProps) {
  const tr = useCoreText();
  const label = confirm?.kind === "discard" ? tr("workspace:discard") : confirm?.kind === "remove" ? tr("workspace:removeAlt") : tr("workspace:saveAnyway");
  return (
    <ConfirmDialog
      open={confirm !== null}
      title={confirm ? title(confirm) : ""}
      body={confirm ? body(confirm) : ""}
      confirmLabel={label}
      variant={confirm?.kind === "secret" ? "default" : "destructive"}
      onCancel={onCancel}
      onConfirm={() => confirm && onConfirm(confirm)}
    />
  );
}
