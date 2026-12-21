import { i18n } from "./i18n";
import { resetText } from "./components/stats/limitsFormat";
import { useAccountsStore } from "./store/accounts";
import type { ClaudePool, PoolSkip } from "./store/claudePool";
import type { ClaudeAccount } from "./types";

export const MAIN_LOGIN = "default";

export function accountLabel(
  id: string,
  pool?: ClaudePool | null,
  accounts: ClaudeAccount[] = useAccountsStore.getState().accounts,
): string {
  if (id === MAIN_LOGIN) return i18n.t("workspace:mainLogin");
  const account = accounts.find((a) => a.id === id);
  if (account) return account.label;
  return pool?.accounts.find((a) => a.id === id)?.email || i18n.t("workspace:removed");
}

export function windowName(window: "fiveHour" | "weekly" | null): string {
  if (window === "fiveHour") return i18n.t("workspace:fiveLimit");
  if (window === "weekly") return i18n.t("workspace:weekLimit");
  return i18n.t("workspace:usageLimit");
}

function withReset(text: string, resetsAt: number, now: number): string {
  const reset = resetText(resetsAt, now);
  return reset ? i18n.t("workspace:resetSuffix", { text, reset }) : text;
}

/** Why an account was passed over, as one sentence without a full stop. */
export function skipSentence(
  id: string,
  skip: PoolSkip,
  pool?: ClaudePool | null,
  now = Date.now(),
  accounts?: ClaudeAccount[],
): string {
  const name = accountLabel(id, pool, accounts);
  switch (skip.kind) {
    case "signedOut":
      return i18n.t("workspace:out", { name });
    case "sameAccount":
      return i18n.t("workspace:same", { name, other: accountLabel(skip.as, pool, accounts) });
    case "notAllowed":
      return i18n.t("workspace:denied", { name });
    case "unconfirmed":
      return i18n.t("workspace:unverified", { name });
    case "onHold":
      return i18n.t("workspace:pausedAccount", { name });
    case "hit":
      return withReset(i18n.t("workspace:hitWindow", { name, limit: windowName(skip.window) }), skip.resetsAt, now);
    case "near":
      return withReset(
        i18n.t("workspace:near", { name, percent: Math.round(skip.percent), limit: windowName(skip.window) }),
        skip.resetsAt,
        now,
      );
  }
}

/** A short status for an account row, from why the picker skipped it. */
export function skipChip(skip: PoolSkip, now = Date.now()): { text: string; tone: "red" | "amber" | "muted" } {
  switch (skip.kind) {
    case "signedOut":
      return { text: i18n.t("workspace:signedOut"), tone: "muted" };
    case "sameAccount":
      return { text: i18n.t("workspace:sameAccount"), tone: "muted" };
    case "notAllowed":
      return { text: i18n.t("workspace:notAllowed"), tone: "muted" };
    case "unconfirmed":
      return { text: i18n.t("workspace:unconfirmed"), tone: "muted" };
    case "onHold":
      return { text: i18n.t("workspace:hold"), tone: "red" };
    case "hit":
      return { text: withReset(i18n.t("workspace:limitHit"), skip.resetsAt, now), tone: "red" };
    case "near":
      return { text: withReset(i18n.t("workspace:usedPercent", { percent: Math.round(skip.percent) }), skip.resetsAt, now), tone: "amber" };
  }
}
