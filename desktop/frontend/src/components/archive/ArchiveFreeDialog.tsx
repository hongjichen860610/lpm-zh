import { i18n, useCoreText } from "../../i18n";
import { trashName } from "../../platform";
import {
  plural,
  rebuildableBytes,
  rebuildableKinds,
  type ArchivedProject,
  type ProjectSize,
} from "../../projectArchive";
import { formatBytes } from "../../syncApi";
import { ConfirmDialog } from "../ui/ConfirmDialog";

// More kinds than this are named as "and N more", so the sentence stays short.
const KINDS_NAMED = 4;

function listed(names: string[]): string {
  const shown = names.slice(0, KINDS_NAMED);
  if (names.length > KINDS_NAMED) shown.push(i18n.t("workflow:totalMore", { total: names.length - KINDS_NAMED }));
  return shown.length > 1 ? i18n.t("workflow:firstAndLast", { first: shown.slice(0, -1).join(", "), last: shown.at(-1) }) : (shown[0] ?? "");
}

/** Asks before the folders a reinstall recreates go to the Trash. */
export function ArchiveFreeDialog({
  projects,
  sizes,
  onCancel,
  onConfirm,
}: {
  projects: ArchivedProject[] | null;
  sizes: ReadonlyMap<string, ProjectSize | null>;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const tr = useCoreText();
  if (!projects || projects.length === 0) return null;
  const measured = projects.map((p) => sizes.get(p.name));
  const total = measured.reduce((n, s) => n + rebuildableBytes(s), 0);
  const kinds = rebuildableKinds(measured).map((k) => k.path);
  const [only] = projects;
  const where =
    projects.length === 1 && only ? only.label : `${plural(projects.length, "archived project")}`;

  return (
    <ConfirmDialog
      open
      title={tr("workflow:freeSize", { size: formatBytes(total) })}
      confirmLabel={tr("workflow:moveToTrash", { trash: trashName() })}
      onCancel={onCancel}
      onConfirm={onConfirm}
      body={
        <div className="flex flex-col gap-2">
          <p>
            {tr("workflow:archiveMove", { folders: listed(kinds), trash: trashName() })}{" "}
            <span className="font-medium text-[var(--text-primary)]">{where}</span>.
          </p>
          <p>
            {tr("workflow:codeGitHistoryAndSetupStayAfter")}
          </p>
        </div>
      }
    />
  );
}
