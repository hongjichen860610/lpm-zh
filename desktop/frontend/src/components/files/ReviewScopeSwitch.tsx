import { useCoreText } from "../../i18n";
import { SegmentedControl } from "../ui/SegmentedControl";
import { branchCaption, type BranchChanges } from "./useBranchChanges";

export type ReviewScope = "uncommitted" | "branch";

interface ReviewScopeSwitchProps {
  scope: ReviewScope;
  // How many files are uncommitted, or null while that is unknown.
  uncommitted: number | null;
  branch: BranchChanges;
  onChange: (scope: ReviewScope) => void;
}

function label(text: string, count: number | null) {
  return (
    <span className="inline-flex items-center justify-center gap-1.5">
      {text}
      {count !== null && <span className="tabular-nums text-[var(--text-muted)]">{count}</span>}
    </span>
  );
}

// Under the rail's Changes view: the uncommitted files, or everything the
// branch's own commits changed since it left its base.
export function ReviewScopeSwitch({ scope, uncommitted, branch, onChange }: ReviewScopeSwitchProps) {
  const tr = useCoreText();
  const base = branch.status === "ready" ? branch.base : null;
  const none = branch.status === "ready" && !base;
  const caption =
    branch.status === "error"
      ? branch.message
      : none
        ? tr("git:noComparison")
        : base && scope === "branch"
          ? tr("git:readOnly", { caption: branchCaption(base) })
          : null;
  return (
    <div className="shrink-0 px-2 pt-1.5">
      <SegmentedControl<ReviewScope>
        value={scope}
        fullWidth
        variant="subtle"
        ariaLabel={tr("git:reviewScope")}
        onChange={onChange}
        options={[
          { value: "uncommitted", label: label(tr("git:uncommitted"), uncommitted) },
          {
            value: "branch",
            label: label(tr("git:branch"), branch.status === "ready" && base ? branch.files.length : null),
            disabled: none,
            tooltip: base ? tr("git:reviewBranch", { caption: branchCaption(base) }) : undefined,
          },
        ]}
      />
      {caption && <p className="px-1 pt-1 text-[11px] leading-snug text-[var(--text-muted)]">{caption}</p>}
    </div>
  );
}
