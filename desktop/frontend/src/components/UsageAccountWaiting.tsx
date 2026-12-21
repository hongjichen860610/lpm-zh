import { i18n } from "../i18n";
import { providerMeta } from "./stats/limitsFormat";
import { UsageEmptyPanel } from "./UsageEmptyPanel";

interface UsageAccountWaitingProps {
  name: string;
  signedIn: boolean;
  projects: string[];
}

function projectList(projects: string[]): string {
  const [first, second] = projects;
  if (projects.length === 1) return first;
  if (projects.length === 2) return i18n.t("workflow:firstOrSecond", { first, second });
  const rest = projects.length - 2;
  return `${first}, ${second}, or ${rest} other project${rest === 1 ? "" : "s"}`;
}

function waitingText({ signedIn, projects }: UsageAccountWaitingProps): string {
  if (!signedIn) {
    return i18n.t("workflow:thisAccountIsnTSignedInYet");
  }
  if (projects.length === 0) {
    return i18n.t("workflow:noProjectUsesThisAccountYetChoose");
  }
  return i18n.t("workflow:waitingForAClaudeReplyOnThis", { projects: projectList(projects) });
}

export function UsageAccountWaiting(props: UsageAccountWaitingProps) {
  return (
    <UsageEmptyPanel dot={providerMeta("claude").dot} dim name={props.name}>
      <p className="text-[13px] leading-relaxed text-[var(--text-secondary)]">
        {waitingText(props)}
      </p>
    </UsageEmptyPanel>
  );
}
