import { useCoreText } from "../i18n";
import { useEffect, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { DuplicateSpace } from "../../bridge/commands";
import { isLow, type DuplicateSpaceInfo } from "../diskSpace";
import { formatBytes } from "../syncApi";
import { HardDriveIcon } from "./icons";

/** The Duplicate dialog's footer note: what the copies take and the room left
 *  where they go, amber when they'd leave the disk low. */
export function DuplicateSpaceLine({
  project,
  worktree,
  count,
  noun,
  where,
}: {
  // The project the copies are made from: where they go is beside it.
  project: string;
  worktree: boolean;
  count: number;
  noun: string;
  // "this Mac", or the paired computer's name.
  where: string;
}) {
  const tr = useCoreText();
  const [space, setSpace] = useState<DuplicateSpaceInfo | null>(null);

  useEffect(() => {
    let current = true;
    setSpace(null);
    if (!project) return;
    DuplicateSpace(project, worktree)
      .then((s) => current && setSpace(s))
      .catch(() => current && setSpace(null));
    return () => {
      current = false;
    };
  }, [project, worktree]);

  if (!space) return null;
  const need = (space.bytes ?? 0) * count;
  const low = isLow(space, need);
  const free = tr("git:diskFree", { only: low ? tr("git:only") : "", size: formatBytes(space.free), where });
  const text =
    low && need > space.free
      ? tr("git:insufficient", { need: formatBytes(need), free: formatBytes(space.free), where })
      : space.bytes === null
        ? tr("git:shared", { free })
        : tr("git:estimate", { size: formatBytes(need), copies: count > 1 ? tr("git:forCopies", { number: count, noun }) : "", free });

  return (
    <p
      className={`mr-auto flex min-w-0 items-center gap-1.5 self-center text-[12px] ${
        low ? "text-[var(--accent-amber-text)]" : "text-[var(--text-muted)]"
      }`}
      title={
        space.bytes === null
          ? tr("git:cloneHelp")
          : tr("git:freeTotal", { free: formatBytes(space.free), total: formatBytes(space.total) })
      }
    >
      {low ? <AlertTriangle size={13} className="shrink-0" /> : <HardDriveIcon size={13} />}
      <span className="truncate">{text}</span>
    </p>
  );
}
