import { i18n, useCoreText } from "../../i18n";
import { useState, type ReactNode } from "react";
import { openReleasePage, PERSONAL_BUILD, UPDATES_INSTALL_IN_APP } from "../../releasePage";
import { relativeAgo } from "../../relativeTime";
import { rowProps } from "../../settings-registry";
import { checkForUpdate, useUpdateCheck } from "../../store/updateCheck";
import type { UpdateInstallState } from "../../store/updateInstall";
import { SettingsRow } from "../SettingsRow";
import { BTN_SECONDARY } from "../ui/buttons";
import type { UpdateInstall } from "../useUpdateInstall";
import { Spinner } from "./Spinner";
import { UpdateSplitButton } from "./UpdateSplitButton";

function installDescription({ phase, progress, cancelling }: UpdateInstallState): string {
  if (cancelling) return i18n.t("advanced:cancellingUpdate");
  if (phase === "installing") return i18n.t("advanced:installingLpmRestartsInAMoment");
  return phase === "downloading" && progress >= 0 ? i18n.t("advanced:downloadingProgress", { progress }) : i18n.t("advanced:downloading");
}

const LINK = "font-medium text-[var(--accent-green-text)] hover:underline";

// Settings › General › Updates: the lpm this Mac runs, and what's next for it.
export function UpdateStatusRow({ version, update }: { version: string; update: UpdateInstall }) {
  const tr = useCoreText();
  const info = useUpdateCheck((s) => s.info);
  const checkedAt = useUpdateCheck((s) => s.checkedAt);
  const [checking, setChecking] = useState(false);
  const [checkError, setCheckError] = useState("");

  const check = async () => {
    setChecking(true);
    setCheckError("");
    update.dismissError();
    try {
      await checkForUpdate();
    } catch (err) {
      setCheckError(String(err));
    } finally {
      setChecking(false);
    }
  };

  const latest = info?.updateAvail ? info.latestVersion : "";
  const error = update.error || checkError;
  const checkButton = (
    <button onClick={() => void check()} className={BTN_SECONDARY}>
      {tr("settings:check")}
    </button>
  );
  const updateButton = UPDATES_INSTALL_IN_APP ? (
    <UpdateSplitButton onNow={update.request} onWait={update.schedule} />
  ) : (
    <button
      onClick={() => openReleasePage(latest)}
      className="rounded-md bg-[var(--accent-green)] px-3 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90"
    >
      {PERSONAL_BUILD ? tr("interface:upstreamNotes") : tr("services:download")}
    </button>
  );

  let description: ReactNode;
  let control: ReactNode = null;
  let below: ReactNode = null;
  if (version === "dev") {
    description = tr("settings:notAvailable");
  } else if (update.active) {
    description = installDescription(update);
    control = (
      <button
        onClick={update.cancel}
        disabled={update.cancelling || update.phase === "installing"}
        className={BTN_SECONDARY}
      >
        {update.phase === "installing" ? <Spinner /> : tr("settings:cancel")}
      </button>
    );
    if (update.phase === "downloading" && update.progress >= 0) {
      below = (
        <div className="mt-2 h-[3px] overflow-hidden rounded-full bg-[var(--bg-active)]">
          <div
            className="h-full bg-[var(--accent-green)] transition-[width] duration-200"
            style={{ width: `${update.progress}%` }}
          />
        </div>
      );
    }
  } else if (update.scheduled) {
    const { version: next, waiting } = update.scheduled;
    description = `${next} installs when done${waiting ? ` · waiting for ${waiting}` : ""}`;
    control = (
      <>
        <button onClick={update.request} className={BTN_SECONDARY}>
          {tr("settings:updateNow")}
        </button>
        <button
          onClick={update.cancelScheduled}
          className="rounded-md px-2 py-1.5 text-xs font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
        >
          {tr("settings:cancel")}
        </button>
      </>
    );
  } else if (checking) {
    description = tr("settings:checking");
    control = (
      <button disabled className={BTN_SECONDARY}>
        <Spinner />
      </button>
    );
  } else if (error) {
    description = <span className="text-[var(--accent-red-text)]">{error}</span>;
    control = latest ? updateButton : checkButton;
  } else if (latest) {
    description = (
      <>
        {tr("settings:available", { version: latest })} ·{" "}
        <button onClick={() => openReleasePage(latest)} className={LINK}>
          {tr("settings:changes")}
        </button>
      </>
    );
    control = updateButton;
  } else if (info) {
    description = checkedAt ? tr("settings:lastCheck", { when: relativeAgo(checkedAt) }) : tr("settings:current");
    control = checkButton;
  } else {
    description = tr("settings:checkNew");
    control = checkButton;
  }

  return (
    <SettingsRow {...rowProps("general.updates")} description={description} below={below}>
      <div className="flex items-center gap-1">{control}</div>
    </SettingsRow>
  );
}
