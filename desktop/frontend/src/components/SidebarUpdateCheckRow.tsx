import { useCoreText } from "../i18n";
import { Check, CircleAlert, CircleArrowUp, Clock, LoaderCircle, RotateCw } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { PERSONAL_BUILD, UPDATES_INSTALL_IN_APP } from "../releasePage";
import { useAppVersion } from "../store/releaseVersions";
import { checkForUpdate, useUpdateCheck } from "../store/updateCheck";
import { useUpdateInstallState } from "../store/updateInstall";

export const UP_TO_DATE_MS = 4000;

type Phase = "idle" | "checking" | "current" | "failed";

interface SidebarUpdateCheckRowProps {
  divider: boolean;
  onUpdate: () => void;
}

const ICON = { size: 14, strokeWidth: 2, className: "shrink-0" };
const GREEN = "text-[var(--accent-green-text)]";

// The More menu's update check answers in its own row, so the menu stays open;
// a release it finds, or the background check found, is offered right there.
export function SidebarUpdateCheckRow({ divider, onUpdate }: SidebarUpdateCheckRowProps) {
  const tr = useCoreText();
  const version = useAppVersion();
  const info = useUpdateCheck((s) => s.info);
  const installing = useUpdateInstallState((s) => s.active);
  const scheduled = useUpdateInstallState((s) => s.scheduled);
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    if (phase !== "current") return;
    const timer = window.setTimeout(() => setPhase("idle"), UP_TO_DATE_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  const check = async () => {
    setPhase("checking");
    setError("");
    try {
      const next = await checkForUpdate();
      setPhase(next?.updateAvail ? "idle" : "current");
    } catch (err) {
      setError(String(err));
      setPhase("failed");
    }
  };

  const latest = info?.updateAvail ? info.latestVersion : "";
  let icon: ReactNode = <RotateCw {...ICON} />;
  let label = tr("navigation:checkUpdate");
  let trailing: ReactNode = null;
  let onClick: (() => void) | undefined = () => void check();
  let title: string | undefined;

  // A development build reads as 0.0.0, so a check would find every release
  // newer and have the sidebar offer to install one over it.
  if (version === "dev") {
    trailing = <span className="text-[var(--text-muted)]">{tr("navigation:devBuild")}</span>;
    title = tr("navigation:devHint");
    onClick = undefined;
  } else if (installing) {
    icon = <LoaderCircle {...ICON} className="shrink-0 animate-spin" />;
    label = tr("navigation:updating");
    onClick = undefined;
  } else if (scheduled) {
    icon = <Clock {...ICON} />;
    label = tr("navigation:waitingAgents");
    title = tr("navigation:scheduled", { version: scheduled.version });
    onClick = undefined;
  } else if (phase === "checking") {
    icon = <LoaderCircle {...ICON} className="shrink-0 animate-spin" />;
    label = tr("navigation:checking");
    onClick = undefined;
  } else if (phase === "failed") {
    icon = <CircleAlert {...ICON} className="shrink-0 text-[var(--accent-red-text)]" />;
    label = tr("navigation:checkFailed");
    trailing = <span className={GREEN}>{tr("navigation:retry")}</span>;
    title = error;
  } else if (latest) {
    icon = <CircleArrowUp {...ICON} className={`shrink-0 ${GREEN}`} />;
    label = tr("navigation:newRelease", { version: latest });
    trailing = <span className={GREEN}>{UPDATES_INSTALL_IN_APP ? tr("navigation:update") : PERSONAL_BUILD ? tr("interface:upstreamNotes") : tr("navigation:download")}</span>;
    onClick = onUpdate;
  } else if (phase === "current") {
    icon = <Check {...ICON} className={`shrink-0 ${GREEN}`} />;
    label = tr("navigation:currentVersion");
    const current = info?.currentVersion || version;
    trailing = current ? <span className="tabular-nums text-[var(--text-muted)]">{current}</span> : null;
  }

  return (
    <>
      {divider && <div className="my-1 h-px bg-[var(--border)]" />}
      <button
        type="button"
        onClick={onClick}
        disabled={!onClick}
        title={title}
        className={`flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors ${
          onClick
            ? "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
            : "text-[var(--text-muted)]"
        }`}
      >
        {icon}
        <span aria-live="polite" className="truncate">
          {label}
        </span>
        {trailing && (
          <span className="ml-auto shrink-0 whitespace-nowrap pl-2 text-[10px] font-medium">{trailing}</span>
        )}
      </button>
    </>
  );
}
