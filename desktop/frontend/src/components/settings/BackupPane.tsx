import { useCoreText } from "../../i18n";
import { useEffect, useState } from "react";
import { TriangleAlert } from "lucide-react";
import { toast } from "../../notifications/toast";
import { ExportConfig, ImportConfig, VaultExportKey, VaultImportKey } from "../../../bridge/commands";
import type { main } from "../../../bridge/models";
import { MACHINE } from "../../machineWords";
import { isMac } from "../../platform";
import { rowProps } from "../../settings-registry";
import { SettingsRow } from "../SettingsRow";
import { SettingsSection } from "../SettingsSection";
import { BTN_PRIMARY, BTN_SECONDARY } from "../ui/buttons";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import { ImportReportModal } from "./ImportReportModal";
import { PassphraseModal } from "./PassphraseModal";
import { Spinner } from "./Spinner";

export function BackupPane() {
  const tr = useCoreText();
  const [exporting, setExporting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [showImportOptions, setShowImportOptions] = useState(false);
  const [showVaultExport, setShowVaultExport] = useState(false);
  const [showVaultImport, setShowVaultImport] = useState(false);
  const [importOverwrite, setImportOverwrite] = useState(false);
  const [importReport, setImportReport] = useState<main.ImportReport | null>(null);

  useEffect(() => {
    if (showImportOptions) setImportOverwrite(false);
  }, [showImportOptions]);

  const handleExport = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const path = await ExportConfig();
      if (path) toast.success(tr("advanced:exportedToPath", { path }));
    } catch (err) {
      toast.error(tr("advanced:exportFailedError", { error: err }));
    } finally {
      setExporting(false);
    }
  };

  const handleImport = async (overwrite: boolean) => {
    setShowImportOptions(false);
    if (importing) return;
    setImporting(true);
    try {
      const report = await ImportConfig(overwrite);
      if (report) setImportReport(report);
    } catch (err) {
      toast.error(tr("advanced:importFailedError", { error: err }));
    } finally {
      setImporting(false);
    }
  };

  const handleVaultExport = async (passphrase: string) => {
    setShowVaultExport(false);
    try {
      const path = await VaultExportKey(passphrase);
      if (path) toast.success(tr("advanced:vaultKeyExportedToPath", { path }));
    } catch (err) {
      toast.error(tr("advanced:vaultExportFailedError", { error: err }));
    }
  };

  const handleVaultImport = async (passphrase: string) => {
    setShowVaultImport(false);
    try {
      await VaultImportKey(passphrase);
      toast.success(tr("advanced:vaultKeyImported"));
    } catch (err) {
      toast.error(tr("advanced:vaultImportFailedError", { error: err }));
    }
  };

  return (
    <>
      <SettingsSection title={tr("advanced:projectsAndSettings")}>
        <SettingsRow {...rowProps("backup.export")}>
          <button onClick={handleExport} disabled={exporting} className={BTN_SECONDARY}>
            {exporting ? <Spinner /> : tr("advanced:export")}
          </button>
        </SettingsRow>
        <SettingsRow {...rowProps("backup.import")}>
          <button onClick={() => setShowImportOptions(true)} disabled={importing} className={BTN_SECONDARY}>
            {importing ? <Spinner /> : tr("advanced:import")}
          </button>
        </SettingsRow>
      </SettingsSection>
      <SettingsSection title={tr("advanced:notesEncryptionKey")}>
        <p className="flex items-start gap-2 bg-[var(--accent-amber)]/10 px-4 py-2.5 text-[12px] leading-relaxed text-[var(--accent-amber-text)]">
          <TriangleAlert size={14} className="mt-0.5 shrink-0" />
          {tr("advanced:notesAreEncryptedWithThisKeyWithout")} {MACHINE.anotherMachine}.
        </p>
        <SettingsRow {...rowProps("backup.vaultExport")}>
          <button onClick={() => setShowVaultExport(true)} className={BTN_PRIMARY}>
            {tr("advanced:backUp")}
          </button>
        </SettingsRow>
        <SettingsRow {...rowProps("backup.vaultImport")}>
          <button onClick={() => setShowVaultImport(true)} className={BTN_SECONDARY}>
            {tr("advanced:restore")}
          </button>
        </SettingsRow>
      </SettingsSection>

      <ConfirmDialog
        open={showImportOptions}
        title={tr("advanced:importConfig")}
        body={
          <>
            <p>{tr("advanced:yourCurrentConfigurationWillBeBackedUp")}</p>
            <label className="mt-4 flex cursor-pointer items-start gap-2 text-[var(--text-primary)]">
              <input type="checkbox" checked={importOverwrite} onChange={(e) => setImportOverwrite(e.target.checked)} className="mt-0.5" />
              <span>
                {tr("advanced:overwriteExistingProjects")}
                <span className="block text-[11px] text-[var(--text-muted)]">{tr("advanced:whenOffProjectsWithTheSameName")}</span>
              </span>
            </label>
          </>
        }
        confirmLabel={tr("advanced:chooseFile")}
        onCancel={() => setShowImportOptions(false)}
        onConfirm={() => handleImport(importOverwrite)}
      />

      <ImportReportModal report={importReport} onClose={() => setImportReport(null)} />

      <PassphraseModal
        open={showVaultExport}
        title={tr("advanced:backUpYourEncryptionKey")}
        body={tr("advanced:chooseAPasswordToProtectTheBackup", { machine: MACHINE.anotherMachine })}
        submitLabel={tr("advanced:backUpAlt")}
        confirm
        onCancel={() => setShowVaultExport(false)}
        onSubmit={handleVaultExport}
      />

      <PassphraseModal
        open={showVaultImport}
        title={tr("advanced:restoreYourEncryptionKey")}
        body={tr("advanced:pickTheBackupFileInTheNext", { machine: MACHINE.thisMachine, location: isMac ? tr("advanced:fromTheKeychain") : "" })}
        submitLabel={tr("advanced:restoreAlt")}
        onCancel={() => setShowVaultImport(false)}
        onSubmit={handleVaultImport}
      />
    </>
  );
}
