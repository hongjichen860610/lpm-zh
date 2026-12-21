import { i18n, useCoreText } from "../i18n";
import { useEffect, useState } from "react";
import { toast } from "../notifications/toast";
import { Play, RefreshCw } from "lucide-react";
import { BarButton } from "./BarButton";
import { RemoveSyncedCopyDialog } from "./RemoveSyncedCopyDialog";
import { SyncGlyph } from "./SyncGlyph";
import { followPause, followResume, followStop, isFirstSync, type FollowState } from "../followApi";

// Relative time only needs to be roughly right, and the row re-renders on every
// real sync anyway; this keeps it honest in between.
const TICK_MS = 15_000;

interface SyncedBarProps {
  follow: FollowState;
  macName: string;
}

// One quiet row above a synced project, saying what this folder is: a mirror of
// another Mac, kept current, for running and testing here. Deliberately not a card
// — it sits under the header without competing with the terminal for attention.
export function SyncedBar({ follow, macName }: SyncedBarProps) {
  const tr = useCoreText();
  useTick(TICK_MS);
  const [removing, setRemoving] = useState(false);

  const fail = (err: unknown) => toast.error(String(err));
  const paused = Boolean(follow.paused);
  // A fault clears itself on a retry the user should not have to wait out: resuming
  // resets the backoff, so offering it as "Retry" is the same door, better named.
  const stuck = !paused && Boolean(follow.lastError) && !follow.syncing;

  return (
    <div className="mt-1 flex items-center gap-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)]/40 px-3 py-1.5 text-[12px]">
      <SyncGlyph follow={follow} />

      <span className="min-w-0 flex-1 truncate text-[var(--text-secondary)]">
        {paused ? (
          <>
            <span className="text-[var(--accent-amber)]">{tr("connected:syncPaused")}</span>
            <Dot />
            {follow.paused}
          </>
        ) : (
          <>
            {tr("connected:mirrorOf")} <span className="text-[var(--text-primary)]">{macName}</span>
            {follow.lastBranch && (
              <>
                <Dot />
                <span className="font-mono">{follow.lastBranch}</span>
              </>
            )}
            <Dot />
            {statusLabel(follow)}
          </>
        )}
      </span>

      {stuck && (
        <BarButton
          icon={<RefreshCw size={11} />}
          onClick={() => void followResume(follow.project).catch(fail)}
        >
          {tr("connected:retryNow")}
        </BarButton>
      )}
      {paused ? (
        <BarButton icon={<Play size={11} />} onClick={() => void followResume(follow.project).catch(fail)}>
          {tr("connected:resume")}
        </BarButton>
      ) : (
        <BarButton onClick={() => void followPause(follow.project).catch(fail)}>{tr("connected:pause")}</BarButton>
      )}
      <BarButton onClick={() => void followStop(follow.project).catch(fail)}>{tr("connected:stopSyncing")}</BarButton>
      <BarButton onClick={() => setRemoving(true)}>{tr("connected:removeCopy")}</BarButton>

      <RemoveSyncedCopyDialog
        open={removing}
        project={follow.project}
        macName={macName}
        onClose={() => setRemoving(false)}
      />
    </div>
  );
}

function Dot() {
  return <span className="mx-1.5 text-[var(--text-muted)]">·</span>;
}

function statusLabel(follow: FollowState): string {
  if (isFirstSync(follow)) return i18n.t("connected:firstSyncRunning");
  if (follow.syncing) return i18n.t("connected:syncingNow");
  if (follow.lastError) return follow.lastError;
  return `${sinceLabel(follow.lastSyncedAt)}${follow.files ? i18n.t("connected:totalFiles", { total: follow.files }) : ""}`;
}

function sinceLabel(at: number): string {
  const seconds = Math.max(0, Math.round((Date.now() - at) / 1000));
  if (seconds < 60) return i18n.t("connected:justNow");
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return i18n.t("connected:timeMAgo", { time: minutes });
  const hours = Math.round(minutes / 60);
  if (hours < 24) return i18n.t("connected:timeHAgo", { time: hours });
  return i18n.t("connected:timeDAgo", { time: Math.round(hours / 24) });
}

function useTick(everyMs: number): void {
  const [, setTick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), everyMs);
    return () => clearInterval(timer);
  }, [everyMs]);
}
