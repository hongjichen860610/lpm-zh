import { useCoreText } from "../../i18n";
import { useState } from "react";
import {
  ChromeImportPick as PickFile,
  ChromeImportSave,
  ChromePasswordSettings,
} from "../../../bridge/commands";
import {
  importKey,
  suggestedImport,
  type ChromeImportFile,
  type ImportRule,
} from "../../sites";
import { toast } from "../../notifications/toast";
import { trashName } from "../../platform";
import { plural } from "../../projectArchive";
import { ruleChoices, type SignInChoice } from "../../signInChoices";
import { BTN_PRIMARY, BTN_QUIET } from "../ui/buttons";
import { Modal } from "../ui/Modal";
import { SignInSegmented } from "../SignInSegmented";
import { ChromeImportPick } from "./ChromeImportPick";
import { ChromeImportStart } from "./ChromeImportStart";

// Import from Chrome: the file Chrome's Password Manager exports, the logins
// the project needs ticked in it (the ones it likely needs already are), then
// the file deleted. lpm never reads
// Chrome's passwords on its own, and this page never sees one.
export function ChromeImportDialog({
  project,
  name,
  touchId,
  onClose,
}: {
  project: string;
  /** The project, as the sidebar names it. */
  name: string;
  touchId: boolean;
  onClose: () => void;
}) {
  const tr = useCoreText();
  const [file, setFile] = useState<ChromeImportFile | null>(null);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [rule, setRule] = useState<ImportRule>("ask");
  const [deleteFile, setDeleteFile] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const openChrome = () => {
    ChromePasswordSettings().catch((err) =>
      toast.error(tr("connected:couldnTOpenChrome"), { description: String(err) }),
    );
  };

  const choose = async () => {
    setBusy(true);
    setError("");
    try {
      const read = await PickFile(project);
      if (read) {
        setFile(read);
        setPicked(
          new Set(read.rows.filter(suggestedImport).map((r) => importKey(r))),
        );
      }
    } catch (err) {
      setError(String(err));
    } finally {
      setBusy(false);
    }
  };

  const close = () => {
    if (file && !busy) {
      toast.info(tr("connected:fileIsStillOnThisComputer", { file: file.name }), {
        description:
          tr("connected:deleteItWhenYouReDoneIt"),
      });
    }
    onClose();
  };

  const save = async () => {
    if (!file || picked.size === 0) return;
    setBusy(true);
    const picks = file.rows
      .filter((r) => picked.has(importKey(r)))
      .map(({ site, username }) => ({ site, username }));
    try {
      const saved = await ChromeImportSave(
        project,
        file.token,
        picks,
        rule,
        deleteFile,
      );
      toast.success(tr("connected:imported", { count: saved }), {
        description: deleteFile ? tr("connected:lpmDeletedFile", { file: file.name }) : undefined,
      });
      onClose();
    } catch (err) {
      toast.error(tr("connected:couldnTImportTheLogins"), { description: String(err) });
      setBusy(false);
    }
  };

  const rules: SignInChoice<ImportRule>[] = ruleChoices(touchId);
  const tickedRows = file?.rows.filter((r) => picked.has(importKey(r))) ?? [];
  const sensitive = tickedRows.some((r) => r.sensitive);
  const updates = tickedRows.some((r) => r.saved);
  const suggested = file?.rows.filter(suggestedImport).length ?? 0;

  return (
    <Modal
      open
      onClose={close}
      contentClassName="flex max-h-[calc(100vh-6rem)] w-[480px] flex-col rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] shadow-xl"
    >
      <div className="shrink-0 px-5 pb-3 pt-5">
        <h3 className="text-base font-semibold text-[var(--text-primary)]">
          {file
            ? tr("connected:pickTheLoginsNameSAgentsNeed", { name })
            : tr("connected:importLoginsFromChrome")}
        </h3>
        <p className="mt-1 text-[12px] leading-snug text-[var(--text-muted)]">
          {file
            ? `${plural(file.rows.length, tr("connected:websiteLogin"))} in “${file.name}”. ${
                suggested
                  ? tr("connected:lpmTickedTheTotalThatProjectKeeps", { total: suggested === 1 ? tr("connected:one") : suggested, project: name })
                  : ""
              }Agents never see them: lpm types them into the site.`
            : tr("connected:lpmNeverReadsChromeSPasswordsOn")}
        </p>
      </div>
      <div className="flex min-h-0 flex-col gap-3.5 overflow-y-auto px-5 pb-4">
        {file ? (
          <>
            <ChromeImportPick
              rows={file.rows}
              picked={picked}
              onChange={setPicked}
              disabled={busy}
            />
            <SignInSegmented
              legend={tr("connected:whenAnAgentNeedsThem")}
              value={rule}
              choices={rules}
              onChange={setRule}
              disabled={busy}
              detail={
                (sensitive || updates) && (
                  <p className="order-last text-[11.5px] leading-snug text-[var(--text-muted)]">
                    {sensitive &&
                      (touchId
                        ? tr("connected:emailBankingAndAccountsLikeThemGet")
                        : rule === "always"
                          ? tr("connected:emailBankingAndAccountsLikeThemStill")
                          : "")}
                    {updates &&
                      tr("connected:loginsNameAlreadyKeepsGetTheNew", { name })}
                  </p>
                )
              }
            />
            <label
              className={`flex cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2 text-[12px] text-[var(--text-secondary)] ${
                deleteFile
                  ? "border-[var(--border)]"
                  : "border-[var(--accent-amber)]/35 bg-[var(--accent-amber)]/[0.06]"
              }`}
            >
              <input
                type="checkbox"
                className="mt-0.5 accent-[var(--accent-blue)]"
                checked={deleteFile}
                onChange={(e) => setDeleteFile(e.target.checked)}
                disabled={busy}
              />
              <span className="flex flex-col">
                <span>{tr("connected:deleteAlt")}{file.name}{tr("connected:afterwards")}</span>
                <span className="text-[11.5px] text-[var(--text-muted)]">
                  {tr("connected:deletedForGoodNotMovedToThe")} {trashName()}{tr("connected:itHoldsEveryPasswordInPlainText")}
                </span>
              </span>
            </label>
          </>
        ) : (
          <ChromeImportStart
            busy={busy}
            error={error}
            onOpenChrome={openChrome}
            onChoose={() => void choose()}
          />
        )}
      </div>
      <div className="flex shrink-0 justify-end gap-2 border-t border-[var(--border)] px-5 py-3">
        <button type="button" className={BTN_QUIET} onClick={close}>
          {tr("connected:cancel")}
        </button>
        {file && (
          <button
            type="button"
            className={BTN_PRIMARY}
            disabled={busy || picked.size === 0}
            onClick={() => void save()}
          >
            {busy
              ? tr("connected:importing")
              : picked.size
                ? tr("connected:importLogins", { count: picked.size })
                : tr("connected:import")}
          </button>
        )}
      </div>
    </Modal>
  );
}
