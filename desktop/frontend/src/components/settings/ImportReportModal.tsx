import { useCoreText } from "../../i18n";
import type { main } from "../../../bridge/models";
import { MACHINE } from "../../machineWords";
import { Modal } from "../ui/Modal";
import { ImportReportList } from "./ImportReportList";
import { ImportReportSection } from "./ImportReportSection";

export function ImportReportModal({
  report,
  onClose,
}: {
  report: main.ImportReport | null;
  onClose: () => void;
}) {
  const tr = useCoreText();
  if (!report) return null;

  const { imported, skipped, missingRoots, missingTools } = report;
  const unportable: string[] = report.unportable ?? [];
  const nothingHappened = imported.length === 0 && skipped.length === 0;

  return (
    <Modal
      open
      onClose={onClose}
      zIndexClassName="z-[60]"
      contentClassName="w-[30rem] max-h-[80vh] overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] p-6 shadow-xl"
    >
      <h3 className="text-base font-semibold text-[var(--text-primary)]">{tr("advanced:importComplete")}</h3>

      {nothingHappened && (
        <p className="mt-3 text-sm text-[var(--text-secondary)]">
          {tr("advanced:theArchiveWasReadButNoProjects")}
        </p>
      )}

      {imported.length > 0 && (
        <ImportReportSection title={tr("advanced:importedTotal", { total: imported.length })} tone="good">
          <ImportReportList items={imported} />
        </ImportReportSection>
      )}

      {skipped.length > 0 && (
        <ImportReportSection
          title={tr("advanced:skippedTotal", { total: skipped.length })}
          tone="warn"
          note={tr("advanced:alreadyExistedLocallyReRunWithOverwrite")}
        >
          <ImportReportList items={skipped} />
        </ImportReportSection>
      )}

      {unportable.length > 0 && (
        <ImportReportSection
          title={tr("advanced:notImportedTotal", { total: unportable.length })}
          tone="warn"
          note={tr("advanced:theirNamesUseCharactersMachineCanT", { machine: MACHINE.thisMachine })}
        >
          <ImportReportList items={unportable} mono />
        </ImportReportSection>
      )}

      {missingRoots.length > 0 && (
        <ImportReportSection
          title={tr("advanced:missingProjectFoldersTotal", { total: missingRoots.length })}
          tone="warn"
          note={tr("advanced:theseProjectsReferenceFoldersThatDonT", { machine: MACHINE.thisMachine })}
        >
          <ul className="flex flex-col gap-1 text-xs font-mono">
            {missingRoots.map((mr: any) => (
              <li key={mr.project} className="rounded bg-[var(--bg-active)] px-2 py-0.5">
                <span className="text-[var(--text-primary)]">{mr.project}</span>
                <span className="text-[var(--text-muted)]"> → {mr.root}</span>
              </li>
            ))}
          </ul>
        </ImportReportSection>
      )}

      {missingTools.length > 0 && (
        <ImportReportSection
          title={tr("advanced:missingToolsTotal", { total: missingTools.length })}
          tone="warn"
          note={tr("advanced:referencedByProjectCommandsButNotFound")}
        >
          <ImportReportList items={missingTools} mono />
        </ImportReportSection>
      )}

      {report.backupPath && (
        <div className="mt-5 rounded-lg border border-[var(--border)] bg-[var(--bg-active)] px-3 py-2 text-xs text-[var(--text-muted)]">
          {tr("advanced:previousConfigBackedUpTo")}
          <div className="mt-0.5 break-all font-mono text-[var(--text-secondary)]">
            {report.backupPath}
          </div>
        </div>
      )}

      <div className="mt-5 flex justify-end">
        <button
          onClick={onClose}
          className="rounded-lg bg-[var(--text-primary)] px-4 py-2 text-sm font-medium text-[var(--bg-primary)] transition-opacity hover:opacity-90"
        >
          {tr("advanced:done")}
        </button>
      </div>
    </Modal>
  );
}
