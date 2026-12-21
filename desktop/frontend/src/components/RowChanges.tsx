import { useCoreText } from "../i18n";
import type { RowStats } from "../sidebarRowDetails";
import type { ChangesSince } from "../sidebarRowLayout";

/** Lines a checkout adds and removes: "+128 −14". */
export function RowChanges({ stats, since }: { stats: RowStats; since: ChangesSince }) {
  const tr = useCoreText();
  const from = since === "branch" ? tr("git:sinceStart") : tr("git:sinceCommit");
  return (
    <span
      className="shrink-0 tabular-nums"
      title={tr("git:stats", { lines: tr("git:lineCount", { count: stats.insertions }), removed: stats.deletions, since: from })}
    >
      <span className="text-[var(--accent-green-text)]">+{stats.insertions}</span>{" "}
      <span className="text-[var(--accent-red-text)]">−{stats.deletions}</span>
    </span>
  );
}
