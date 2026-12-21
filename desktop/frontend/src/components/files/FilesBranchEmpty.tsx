import { useCoreText } from "../../i18n";
import { branchCaption, type BranchChanges } from "./useBranchChanges";

// The Branch scope with nothing to show: still looking, nothing to compare
// with, or a branch with no commits of its own yet.
export function FilesBranchEmpty({ branch }: { branch: BranchChanges }) {
  const tr = useCoreText();
  const text =
    branch.status === "loading"
      ? tr("git:inspecting")
      : branch.status === "error"
        ? branch.message
        : !branch.base
          ? tr("git:noUpstream")
          : branch.base.commits === 0
            ? tr("git:noOwn", { base: branch.base.name })
            : tr("git:noFiles", { caption: branchCaption(branch.base) });
  return (
    <div className="flex h-full items-center justify-center px-8 text-center text-[13px] text-[var(--text-muted)]">
      {text}
    </div>
  );
}
