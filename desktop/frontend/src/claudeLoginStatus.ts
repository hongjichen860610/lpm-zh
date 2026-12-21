import { i18n } from "./i18n";
// An account's sign-in as the accounts list reads it.
export interface ClaudeLoginStatus {
  signedIn: boolean;
  email: string;
  // "Max 20x", "Pro"…; empty when the plan isn't known.
  planLabel: string;
  // The other profile signed in as the same Claude account, by name.
  sameAsName?: string;
}

// "Signed in as ada@example.com · Max 20x", leaving out whatever isn't known.
export function signedInLine({ email, planLabel }: ClaudeLoginStatus): string {
  const who = email ? i18n.t("workspace:loginEmail", { email }) : i18n.t("workspace:signedIn");
  return planLabel ? `${who} · ${planLabel}` : who;
}

// "Signed in as ada@example.com, the same Claude account as Main login".
export function sameLoginLine({ email, sameAsName }: ClaudeLoginStatus): string {
  return email
    ? i18n.t("workspace:sameUser", { email, name: sameAsName })
    : i18n.t("workspace:sameUserAnon", { name: sameAsName });
}

// "Signed in as ada@example.com now. Waiting for the browser…"
export function waitingLine({ email }: ClaudeLoginStatus): string {
  return email ? i18n.t("workspace:waitingUser", { email }) : i18n.t("workspace:waitingBrowser");
}

// Signed in, as an account no other profile holds.
export function signedInAlone(status: ClaudeLoginStatus): boolean {
  return status.signedIn && !status.sameAsName;
}
