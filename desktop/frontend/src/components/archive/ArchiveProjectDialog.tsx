import { i18n, useCoreText } from "../../i18n";
import { archiveLocation, plural } from "../../projectArchive";
import { DEFAULT_SIDEBAR_NAV } from "../../sidebarNav";
import { useProjectArchiveStore } from "../../store/projectArchive";
import { useSettingsStore } from "../../store/settings";
import { ConfirmDialog } from "../ui/ConfirmDialog";

function copiesSentence(copies: number): string {
  return copies === 1
    ? i18n.t("workflow:itsDuplicateOrWorktreeIsArchivedWith")
    : i18n.t("workflow:itsTotalDuplicatesAndWorktreesAreArchived", { total: copies });
}

/** Asks before a project is archived, saying what stops, what pauses, and
 *  where to bring it back from. */
export function ArchiveProjectDialog() {
  const tr = useCoreText();
  const asking = useProjectArchiveStore((s) => s.asking);
  const dismiss = useProjectArchiveStore((s) => s.dismiss);
  const confirm = useProjectArchiveStore((s) => s.confirm);
  const inSidebar = useSettingsStore((s) => s.sidebarNavInSidebar ?? DEFAULT_SIDEBAR_NAV);
  if (!asking) return null;

  const { label, preview, terminals } = asking;
  const stops = [
    preview.running ? tr("workflow:stopsItsServices") : "",
    terminals > 0 ? tr("workflow:closesItsTotal", { total: plural(terminals, "terminal") }) : "",
  ].filter(Boolean);

  return (
    <ConfirmDialog
      open
      title={tr("workflow:archiveName", { name: label })}
      confirmLabel={stops.length > 0 ? tr("workflow:stopAndArchive") : tr("workflow:archive")}
      onCancel={dismiss}
      onConfirm={() => void confirm()}
      body={
        <div className="flex flex-col gap-2">
          <p>
            <span className="font-medium text-[var(--text-primary)]">{label}</span> {tr("workflow:leavesTheSidebarItsSetupNotesAnd")}
            {preview.copies > 0 && ` ${copiesSentence(preview.copies)}`}
          </p>
          {stops.length > 0 && <p>{tr("workflow:archiving")} {stops.join(tr("workflow:and"))}.</p>}
          {preview.automations > 0 && (
            <p>
              {preview.automations === 1
                ? tr("workflow:itsAutomationPauses")
                : tr("workflow:itsTotalAutomationsPause", { total: preview.automations })}{" "}
              {tr("workflow:untilYouUnarchiveIt")}
            </p>
          )}
          <p>
            {tr("workflow:youCanUnarchiveItAnytimeFrom")}{" "}
            <span className="font-medium text-[var(--text-primary)]">
              {archiveLocation(inSidebar)}
            </span>
            .
          </p>
        </div>
      }
    />
  );
}
