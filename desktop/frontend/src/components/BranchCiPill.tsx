import { useCoreText } from "../i18n";
import { checksLabel, summarizeChecks } from "../prChecks";
import { useBranchPr } from "../store/branchPr";
import type { CommitChecksInfo } from "../types";
import { ChecksButton, checkStateIcon } from "./ChecksButton";
import { FOOTER_PILL_CLASS } from "./footerPill";

interface BranchCiPillProps {
  projectName: string;
  projectPath: string;
  branch: string;
  commit: CommitChecksInfo;
  /** Local commits not pushed yet, which CI hasn't seen. */
  ahead: number;
}


// CI for a branch with no open pull request, beside the branch button: the
// checks on the commit it last pushed, with the same menu a PR's checks have.
export function BranchCiPill({ projectName, projectPath, branch, commit, ahead }: BranchCiPillProps) {
  const tr = useCoreText();
  const markRerun = useBranchPr((s) => s.markRerun);
  const summary = summarizeChecks(commit.checks);
  if (!summary) return null;
  const short = commit.sha.slice(0, 7);
  const label = checksLabel(summary);
  const unpushed = ahead > 0 ? tr("git:notPushed", { commits: tr("git:commitCount", { count: ahead }) }) : "";
  return (
    <ChecksButton
      projectName={projectName}
      projectPath={projectPath}
      checks={commit.checks}
      summary={summary}
      heading={tr("git:checkBranch", { branch, short })}
      subheading={commit.title}
      note={unpushed && tr("git:checkNote", { unpushed, short })}
      title={tr("git:branchCI", { branch, label, suffix: unpushed && ` · ${unpushed}` })}
      githubUrl={`${commit.url}/checks`}
      fixPrompt={commit.fixPrompt}
      onRerun={(runIds) => markRerun(projectPath, runIds)}
      className={`${FOOTER_PILL_CLASS} rounded-md ${unpushed ? "opacity-60 hover:opacity-100" : ""}`}
    >
      {checkStateIcon(summary.verdict)}
      <span>CI</span>
      {summary.verdict !== "pass" && <span className="tabular-nums text-[var(--composer-fg-muted)]">{label}</span>}
    </ChecksButton>
  );
}
