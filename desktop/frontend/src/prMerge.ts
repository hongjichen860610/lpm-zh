import { checksSummary } from "./prChecks";
import { prWords } from "./gitForge";
import { i18n } from "./i18n";
import type { PrCheckState, PrMergeMethod, PrMergeWatch, PullRequestMergeInfo } from "./types";

// GitHub's merge button order.
const MERGE_METHODS: PrMergeMethod[] = ["merge", "squash", "rebase"];

export const MERGE_METHOD_LABEL: Record<PrMergeMethod, string> = {
  merge: "Create a merge commit",
  squash: "Squash and merge",
  rebase: "Rebase and merge",
};

const METHOD_KEY = "lpm.prMerge.method";

export function savedMergeMethod(): string | null {
  try {
    return localStorage.getItem(METHOD_KEY);
  } catch {
    return null;
  }
}

export function saveMergeMethod(method: PrMergeMethod): void {
  try {
    localStorage.setItem(METHOD_KEY, method);
  } catch {
    // ignore storage failures (private mode, quota)
  }
}

/** The methods the repository allows; all of GitHub's when it didn't say. */
export function allowedMethods(methods: PrMergeMethod[] | undefined): PrMergeMethod[] {
  const allowed = MERGE_METHODS.filter((method) => methods?.includes(method));
  return allowed.length ? allowed : MERGE_METHODS;
}

/** The method picked last time (squash until then) when the repository allows
 *  it, else its first, as the phone does. */
export function pickMethod(methods: PrMergeMethod[], saved: string | null): PrMergeMethod {
  const allowed = allowedMethods(methods);
  return allowed.find((method) => method === (saved ?? "squash")) ?? allowed[0];
}

export function conflicts(info: PullRequestMergeInfo): boolean {
  return info.merge.mergeable === "CONFLICTING" || info.merge.state === "DIRTY";
}

export const baseName = (info: PullRequestMergeInfo) => info.merge.base || i18n.t("git:baseBranch");

/** How the card can merge it now. A `note` says why the button is held back
 *  when the checks, review and conflict lines don't already. */
export interface MergeStatus {
  /** "checking" while GitHub works out whether it merges cleanly. */
  kind: "ready" | "checking" | "waiting" | "blocked";
  note?: string;
  /** Checks are running: lpm can merge once they pass. */
  wait: boolean;
  /** GitHub merges it as it stands. */
  now: boolean;
  /** Can merge as it stands past the base branch's rules ("Bypass requirements"). */
  bypass: boolean;
}

const MERGES_AS_IS = new Set(["CLEAN", "HAS_HOOKS", "UNSTABLE"]);

// The phone's GitMergeStatus, read the same way, except that failing checks
// hold the button back here instead of hiding it, running checks can be waited
// for, and someone GitHub lets bypass the rules may.
export function mergeStatus(info: PullRequestMergeInfo): MergeStatus {
  const { merge } = info;
  const base = merge.base || i18n.t("git:itsBaseBranch");
  const none = { wait: false, now: false, bypass: false };
  const bypass = !!merge.canBypass && (merge.state === "BLOCKED" || merge.state === "BEHIND");
  if (info.isDraft || merge.state === "DRAFT") {
    const words = prWords(info);
    const note = i18n.t("git:draftCannotMerge", { noun: words.noun, site: words.site });
    return { kind: "blocked", note, ...none };
  }
  if (conflicts(info)) return { kind: "blocked", ...none };
  const verdict = checksSummary(info)?.verdict;
  if (verdict === "fail") return { kind: "blocked", ...none, bypass };
  if (verdict === "pending") return { kind: "waiting", wait: true, now: MERGES_AS_IS.has(merge.state), bypass };
  if (MERGES_AS_IS.has(merge.state)) return { kind: "ready", ...none, now: true };
  const bypassHint = bypass ? i18n.t("git:bypassHint") : "";
  switch (merge.state) {
    case "BEHIND":
      return { kind: "blocked", note: i18n.t("git:branchBehind", { base }), ...none, bypass };
    case "BLOCKED":
      if (merge.review === "CHANGES_REQUESTED" || merge.review === "REVIEW_REQUIRED") {
        return { kind: "blocked", ...none, bypass };
      }
      return { kind: "blocked", note: i18n.t("git:mergeRulesBlock", { base, hint: bypassHint }), ...none, bypass };
    default:
      return { kind: "checking", ...none };
  }
}

/** What the merge button does: wait for the checks, merge as it stands, or
 *  bypass the rules. */
export type MergeMode = "wait" | "now" | "bypass";

/** The mode picked when it's still on offer, else the first of waiting and
 *  merging now; bypassing is only ever picked by hand, as on GitHub. */
export function mergeMode(status: MergeStatus, picked: MergeMode | null): MergeMode | null {
  if (picked && status[picked]) return picked;
  if (status.wait) return "wait";
  if (status.now) return "now";
  return null;
}

interface CardLine {
  text: string;
  tone: PrCheckState;
}

export function reviewLine(review: string): CardLine | null {
  if (review === "APPROVED") return { text: i18n.t("git:reviewApproved"), tone: "pass" };
  if (review === "CHANGES_REQUESTED") return { text: i18n.t("git:reviewChangesRequested"), tone: "fail" };
  if (review === "REVIEW_REQUIRED") return { text: i18n.t("git:reviewRequired"), tone: "pending" };
  return null;
}

export function conflictLine(info: PullRequestMergeInfo): CardLine {
  if (conflicts(info)) return { text: i18n.t("git:conflictsWith", { base: baseName(info) }), tone: "fail" };
  if (info.merge.mergeable === "MERGEABLE") return { text: i18n.t("git:noConflictsWith", { base: baseName(info) }), tone: "pass" };
  return { text: i18n.t("git:checkingConflicts"), tone: "pending" };
}

const bypassClause = (base: string) => i18n.t("git:bypassClause", { base });

/** What "When checks pass" in the merge menu does. */
export function waitText(running: number, bypass: boolean, base: string): string {
  return i18n.t("git:waitText", { count: running, bypass: bypass ? bypassClause(base) : "" });
}

/** What an armed wait will do, in the card. */
export function armedText(
  watch: Pick<PrMergeWatch, "method" | "bypass" | "deleteBranch">,
  base: string,
  site = "GitHub",
): string {
  const bypass = watch.bypass ? bypassClause(base) : "";
  const branch = watch.deleteBranch ? i18n.t("git:armedDeleteBranch", { site }) : "";
  return i18n.t("git:armedMerge", {
    method: i18n.t("git:mergeMethodLabel." + watch.method),
    bypass,
    branch,
  });
}

export function mergedText(branch: string, deletedBranch: boolean): string {
  const stays = branch ? i18n.t("git:checkoutStaysOn", { branch }) : i18n.t("git:checkoutStays");
  return deletedBranch ? i18n.t("git:branchDeleted", { site: "GitHub", stays }) : stays;
}
