import { useCoreText } from "../../i18n";
import { TriangleAlert } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "../../notifications/toast";
import { RestartServices, ServicesBuild } from "../../../bridge/commands";
import { BTN_SECONDARY } from "../ui/buttons";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import { Spinner } from "./Spinner";

interface Build {
  running?: boolean;
  projects?: number;
  version?: string;
  current?: boolean;
}

// Settings › General › Updates: services still on the lpm from before an
// update, with the restart that moves them onto this one.
export function ServicesBuildNotice({ appVersion }: { appVersion: string }) {
  const tr = useCoreText();
  const [build, setBuild] = useState<Build | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [restarting, setRestarting] = useState(false);

  useEffect(() => {
    ServicesBuild().then(setBuild, () => {});
  }, []);

  if (!build?.running || build.current) return null;

  const restart = async () => {
    setConfirming(false);
    setRestarting(true);
    try {
      await RestartServices();
      toast.success(tr("services:servicesUpdated", { appVersion }));
    } catch (err) {
      toast.error(String(err));
    } finally {
      setRestarting(false);
      setBuild(await ServicesBuild().catch(() => null));
    }
  };

  const projects = build.projects ?? 1;
  const where = projects === 1 ? "1 project" : `${projects} projects`;
  const running = build.version ? `lpm ${build.version}` : "an older lpm";
  return (
    <>
      <div
        data-settings-row="general.servicesBuild"
        className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 bg-[var(--accent-amber)]/8 px-4 py-2.5"
      >
        <p className="flex min-w-0 items-center gap-2 text-xs text-[var(--text-primary)]">
          <TriangleAlert size={13} className="shrink-0 text-[var(--accent-amber)]" />
          {restarting ? tr("services:restartingServices") : tr("services:servicesVersion", { where, running })}
        </p>
        <button onClick={() => setConfirming(true)} disabled={restarting} className={BTN_SECONDARY}>
          {restarting ? <Spinner /> : tr("services:restartServices")}
        </button>
      </div>
      <ConfirmDialog
        open={confirming}
        title={tr("services:restartAllServices")}
        confirmLabel={tr("services:restartServices")}
        body={tr("services:servicesRestart", { running, appVersion })}
        onCancel={() => setConfirming(false)}
        onConfirm={() => void restart()}
      />
    </>
  );
}
