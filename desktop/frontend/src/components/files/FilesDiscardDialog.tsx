import { useCoreText } from "../../i18n";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import type { DiscardTarget } from "./useFileDiscard";

interface FilesDiscardDialogProps {
  target: DiscardTarget | null;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  zIndexClassName?: string;
}

export function FilesDiscardDialog({
  target,
  busy,
  onCancel,
  onConfirm,
  zIndexClassName,
}: FilesDiscardDialogProps) {
  const tr = useCoreText();
  const count = target?.paths.length ?? 0;
  return (
    <ConfirmDialog
      open={target !== null}
      title={tr("git:discardTitle")}
      variant="destructive"
      confirmLabel={tr("git:discard")}
      disabled={busy}
      zIndexClassName={zIndexClassName}
      body={
        <span>
          {target?.isDir
            ? tr("git:discardDir", { count, name: target.path })
            : tr("git:discardPath", { path: target?.path })}{" "}
          {tr("git:discardKept")}
        </span>
      }
      onCancel={onCancel}
      onConfirm={onConfirm}
    />
  );
}
