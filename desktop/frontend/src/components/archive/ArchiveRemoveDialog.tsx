import { useCoreText } from "../../i18n";
import { trashName } from "../../platform";
import { copiesWord, type ArchivedProject } from "../../projectArchive";
import { useAppStore } from "../../store/app";
import { useProjectArchiveStore } from "../../store/projectArchive";
import { ConfirmDialog } from "../ui/ConfirmDialog";

// "lpm" forgets the project and keeps its folder; "disk" also moves the folder
// to the Trash.
export type ArchiveRemoval = { project: ArchivedProject; from: "lpm" | "disk" };

/** Removes an archived project, saying what goes with it the way the sidebar's
 *  Remove from lpm and Remove from disk do. */
export function ArchiveRemoveDialog({
  removal,
  onClose,
}: {
  removal: ArchiveRemoval | null;
  onClose: () => void;
}) {
  const tr = useCoreText();
  const removeProject = useAppStore((s) => s.removeProject);
  const removeProjectCascade = useAppStore((s) => s.removeProjectCascade);
  const removeProjectFromDisk = useAppStore((s) => s.removeProjectFromDisk);
  const load = useProjectArchiveStore((s) => s.load);
  if (!removal) return null;

  const { name, label, copies } = removal.project;
  const disk = removal.from === "disk";
  const remove = async () => {
    onClose();
    if (disk) await removeProjectFromDisk(name);
    else await (copies > 0 ? removeProjectCascade(name) : removeProject(name));
    await load();
  };
  const copiesGo =
    copies === 1
      ? tr("workflow:itsDuplicateOrWorktreeIsDeletedFrom")
      : tr("workflow:itsCopiesAreDeletedFromDiskFolders", { copies: copiesWord(copies) });

  return (
    <ConfirmDialog
      open
      variant="destructive"
      title={disk ? tr("workflow:removeFromDisk") : tr("workflow:removeProject")}
      confirmLabel={disk || copies > 0 ? tr("workflow:delete") : tr("workflow:remove")}
      confirmText={label}
      onCancel={onClose}
      onConfirm={() => void remove()}
      body={
        <div className="flex flex-col gap-2">
          <p>
            {tr("workflow:remove")} <span className="font-medium text-[var(--text-primary)]">{label}</span> {tr("workflow:fromLpm")}{disk ? tr("workflow:andMoveItsFolderToTheTrash", { trash: trashName() }) : ""}{tr("workflow:thisDeletesItsServicesActionsTerminalsAnd")}
            {!disk && tr("workflow:itsNotesMemoryAndFolderOnDisk")}
          </p>
          {copies > 0 && <p>{copiesGo} {tr("workflow:thisCanTBeUndone")}</p>}
          {disk && <p>{tr("workflow:youCanRestoreTheFolderFromThe")} {trashName()}.</p>}
        </div>
      }
    />
  );
}
