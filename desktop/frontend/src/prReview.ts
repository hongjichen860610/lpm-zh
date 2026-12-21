import { i18n } from "./i18n";
import type { PrReview, PullRequestInfo } from "./types";

type ReviewState = PrReview["state"];

const LABEL: Record<ReviewState, string> = {
  approved: "reviewApproved",
  changes: "reviewChangesRequested",
  waiting: "reviewWaiting",
};

/** An open, ready pull request's review; a draft, merged or closed one has
 *  none to show. */
export function shownReview(pr: PullRequestInfo): PrReview | null {
  if (pr.state !== "OPEN" || pr.isDraft) return null;
  return pr.review ?? null;
}

export function reviewLabel(review: PrReview): string {
  return i18n.t("git:" + LABEL[review.state]);
}

/** Who stands where, the verdict's own line first: "Approved by anna" over
 *  "Waiting on mark". */
export function reviewHover(review: PrReview): string {
  const lines: Record<ReviewState, string> = {
    approved: named("git:approvedBy", review.approvedBy),
    changes: named("git:changesRequestedBy", review.changesBy),
    waiting: named("git:waitingOn", review.waitingOn),
  };
  const others = (Object.keys(lines) as ReviewState[]).filter((state) => state !== review.state).map((state) => lines[state]);
  return [lines[review.state] || reviewLabel(review), ...others].filter(Boolean).join("\n");
}

function named(key: string, who: readonly string[] | undefined): string {
  return who?.length ? i18n.t(key, { who: who.join(", ") }) : "";
}
