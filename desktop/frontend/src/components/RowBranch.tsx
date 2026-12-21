import { useCoreText } from "../i18n";
import { GitBranch } from "lucide-react";

/** The branch a checkout is on, cut with an ellipsis when space runs out. */
export function RowBranch({ branch }: { branch: string }) {
  const tr = useCoreText();
  return (
    <span className="inline-flex min-w-0 items-center gap-1" title={tr("git:onBranchName", { branch })}>
      <GitBranch size={10} className="shrink-0" aria-hidden="true" />
      <span className="truncate">{branch}</span>
    </span>
  );
}
