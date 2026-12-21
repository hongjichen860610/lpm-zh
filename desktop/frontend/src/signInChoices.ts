import { i18n } from "./i18n";
// The choices a saved login is made with, the same wherever one is saved: the
// card after signing in, the Sites page's dialog and Import from Chrome. lpm
// Link shows the same words.
import type { ReactNode } from "react";
import type { SignInCode, SignInRule, SignInShare } from "./signin";

export interface SignInChoice<T extends string> {
  value: T;
  /** The choice in full, as a row that sums the setting up names it. */
  label: string;
  /** Its segment's name. */
  short: string;
  hint?: ReactNode;
}

export function shareChoices(project: string): SignInChoice<SignInShare>[] {
  return [
    { value: "only", label: i18n.t("interface:onlyProject", { project }), short: i18n.t("interface:onlyProject", { project }) },
    {
      value: "pick",
      label: i18n.t("interface:projectAndOtherProjectsIPick", { project }),
      short: i18n.t("interface:projectPicked", { project }),
    },
    { value: "all", get label() { return i18n.t("interface:allProjects"); }, get short() { return i18n.t("interface:allProjects"); } },
  ];
}

export const CODE_CHOICES: SignInChoice<SignInCode>[] = [
  {
    value: "none",
    get label() { return i18n.t("interface:none"); },
    get short() { return i18n.t("interface:none"); },
    get hint() { return i18n.t("interface:theSiteAsksForNoCodeAfter"); },
  },
  {
    value: "key",
    get label() { return i18n.t("interface:authenticatorKey"); },
    get short() { return i18n.t("interface:authenticatorKey"); },
    get hint() { return i18n.t("interface:lpmMakesThe6DigitCodesFrom"); },
  },
  {
    value: "ask",
    get label() { return i18n.t("interface:askMeForTheCode"); },
    get short() { return i18n.t("interface:askMe"); },
    get hint() { return i18n.t("interface:youTypeItHereOrOnYour"); },
  },
];

/** When lpm may fill it, Touch ID only where this computer has it. */
export function ruleChoices(
  touchId: boolean,
): SignInChoice<Exclude<SignInRule, "self">>[] {
  return [
    {
      value: "ask",
      get label() { return i18n.t("interface:askMeEachTime"); },
      get short() { return i18n.t("interface:askMe"); },
      get hint() { return i18n.t("interface:allowOrDenyHereOrOnYour"); },
    },
    ...(touchId
      ? [
          {
            value: "touchId" as const,
            get label() { return i18n.t("interface:askWithTouchId"); },
            get short() { return i18n.t("interface:touchId"); },
            get hint() { return i18n.t("interface:touchIdOrYourMacPasswordHere"); },
          },
        ]
      : []),
    {
      value: "always",
      get label() { return i18n.t("interface:alwaysWithoutAsking"); },
      get short() { return i18n.t("interface:always"); },
      get hint() { return i18n.t("interface:lpmSignsAgentsInAndTellsYou"); },
    },
  ];
}

export const SELF_CHOICE: SignInChoice<SignInRule> = {
  value: "self",
  get label() { return i18n.t("interface:donTFillItIAlwaysSign"); },
  get short() { return i18n.t("interface:iSignIn"); },
  get hint() { return i18n.t("interface:lpmKeepsNoPasswordForItYou"); },
};

/** Who may use the login, in a few words. */
export function shareSummary(
  share: SignInShare,
  project: string,
  picked: string[],
): string {
  if (share === "all") return i18n.t("interface:allProjects");
  if (share === "only") return i18n.t("interface:onlyProject", { project });
  if (picked.length === 0) return i18n.t("interface:projectAndProjectsYouPick", { project });
  return [project, ...picked].join(", ");
}

/** What a save sends for the choices made: no code without a fill, and a key
 * only for "key". */
export function chosenFields(c: {
  share: SignInShare;
  picked: string[];
  code: SignInCode;
  key: string;
  rule: SignInRule;
}) {
  const fills = c.rule !== "self";
  return {
    share: c.share,
    projects: c.share === "pick" ? c.picked : [],
    code: fills ? c.code : ("none" as const),
    key: fills && c.code === "key" ? c.key.trim() : "",
    rule: c.rule,
  };
}
