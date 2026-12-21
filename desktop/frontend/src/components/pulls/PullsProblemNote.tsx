import { useCoreText } from "../../i18n";
import type { ReactNode } from "react";
import { GitMerge, GitPullRequest, TriangleAlert } from "lucide-react";
import { BrowserOpenURL } from "../../../bridge/runtime";
import { cliLoginCommand, forgeWords } from "../../gitForge";
import type { PullsProblem } from "../../pulls";
import { BTN_SECONDARY_SM } from "../ui/buttons";
import { EmptyState } from "../ui/EmptyState";

interface PullsProblemNoteProps {
  problem: PullsProblem;
  /** Runs a command in a new terminal tab beside this one. */
  onRunCommand: (command: string) => void;
}

const CLI = forgeWords("github");

export function PullsProblemNote({ problem, onRunCommand }: PullsProblemNoteProps) {
  const tr = useCoreText();
  const action = (label: string, onClick: () => void): ReactNode => (
    <button type="button" onClick={onClick} className={`${BTN_SECONDARY_SM} mt-3`}>
      {label}
    </button>
  );
  switch (problem) {
    case "noCli":
      return (
        <EmptyState
          icon={<TriangleAlert size={18} />}
          title={tr("git:connectGithub")}
          body={tr("git:cliHelp")}
        >
          {action(tr("git:getCli"), () => BrowserOpenURL(CLI.cliUrl))}
        </EmptyState>
      );
    case "signedOut":
      return (
        <EmptyState
          icon={<TriangleAlert size={18} />}
          title={tr("git:login")}
          body={tr("git:signInHelp")}
        >
          {action(tr("git:signIn"), () => onRunCommand(cliLoginCommand(null)))}
        </EmptyState>
      );
    case "gitLab":
      return (
        <EmptyState
          icon={<GitMerge size={18} />}
          title={tr("git:githubOnly")}
          body={tr("git:gitlabHelp")}
        />
      );
    case "notOnGitHub":
      return (
        <EmptyState
          icon={<GitPullRequest size={18} />}
          title={tr("git:notGithub")}
          body={tr("git:githubRepo")}
        />
      );
  }
}
