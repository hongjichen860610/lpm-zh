import { i18n } from "../i18n";
import { newDiscussionUrl, newIssueUrl } from "../githubIssue";
import type { FeedbackKind } from "./feedbackDraft";

export interface FeedbackKindOption {
  value: FeedbackKind;
  title: string;
  target: "issue" | "discussion";
  where: string;
  hint: string;
  url: (title: string, body: string) => string;
}

// Bugs are work to track, so they become issues; ideas and questions are a
// conversation others can join, upvote or answer, so they become discussions.
export const FEEDBACK_KINDS: readonly FeedbackKindOption[] = [
  {
    value: "bug",
    get title() { return i18n.t("interface:bug"); },
    target: "issue",
    get where() { return i18n.t("interface:githubIssue"); },
    get hint() { return i18n.t("interface:bugsOpenAGithubIssueWhereThe"); },
    url: (title, body) => newIssueUrl({ title, body, labels: ["bug"] }),
  },
  {
    value: "suggestion",
    get title() { return i18n.t("interface:idea"); },
    target: "discussion",
    get where() { return i18n.t("interface:githubDiscussionInIdeas"); },
    get hint() { return i18n.t("interface:ideasStartAGithubDiscussionOthersCan"); },
    url: (title, body) => newDiscussionUrl({ title, body, category: "ideas" }),
  },
  {
    value: "question",
    get title() { return i18n.t("interface:question"); },
    target: "discussion",
    get where() { return i18n.t("interface:githubDiscussionInQA"); },
    get hint() { return i18n.t("interface:questionsStartAQADiscussionAnyone"); },
    url: (title, body) => newDiscussionUrl({ title, body, category: "q-a" }),
  },
];

export const SUBMIT_LABEL = { get issue() { return i18n.t("interface:openGithubIssue"); }, get discussion() { return i18n.t("interface:startGithubDiscussion"); } };
