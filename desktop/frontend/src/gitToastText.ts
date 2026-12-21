import { i18n } from "./i18n";
const commits = (n: number) => i18n.t("git:commitCount", { count: n });

export function pushedText(ahead: number, branch: string): string {
  if (ahead <= 0) return branch ? i18n.t("git:pushedBranch", { branch }) : i18n.t("git:pushed");
  return branch ? i18n.t("git:pushedFrom", { commits: commits(ahead), branch }) : i18n.t("git:pushedCount", { commits: commits(ahead) });
}

export function pulledText(behind: number, branch: string): string {
  if (behind <= 0) return branch ? i18n.t("git:pulledBranch", { branch }) : i18n.t("git:pulled");
  return branch ? i18n.t("git:pulledInto", { commits: commits(behind), branch }) : i18n.t("git:pulledCount", { commits: commits(behind) });
}

export function syncedText(behind: number, ahead: number, branch: string): string {
  const what = i18n.t("git:synced", { behind, commits: commits(ahead) });
  return branch ? i18n.t("git:syncedOn", { summary: what, branch }) : what;
}

export function pulledAndPushedText(branch: string): string {
  return branch ? i18n.t("git:pulledPushedBranch", { branch }) : i18n.t("git:pulledPushed");
}
