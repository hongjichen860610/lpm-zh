import { i18n } from "./i18n";
import { baseName } from "./prMerge";
import type { PullRequestMergeInfo } from "./types";

/** What a Fix with … agent opened from the PR card is handed. */
export function fixDescription(info: PullRequestMergeInfo, comments: number): string {
  const open = i18n.t("git:openReviewComment", { count: comments });
  if (info.fixPrompt) {
    return comments > 0 ? i18n.t("git:fixChecksAndComments", { comments: open }) : i18n.t("git:fixChecks");
  }
  if (info.resolvePrompt) {
    const resolve = i18n.t("git:fixResolve", { base: baseName(info) });
    return comments > 0 ? i18n.t("git:fixResolveAndComments", { resolve, comments: open }) : resolve;
  }
  return i18n.t("git:fixComments", { comments: open });
}
