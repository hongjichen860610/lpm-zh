import { i18n, useCoreText } from "../i18n";
import type { ReactNode } from "react";
import { CircleDot, ExternalLink, MessagesSquare } from "lucide-react";
import { FeedbackBotMessage } from "./FeedbackBotMessage";
import { FeedbackKindPicker } from "./FeedbackKindPicker";
import type { FeedbackKind } from "./feedbackDraft";
import { FEEDBACK_KINDS, SUBMIT_LABEL, type FeedbackKindOption } from "./feedbackKinds";
import { BTN_PRIMARY } from "./ui/buttons";

const NAMES: Record<FeedbackKind, { guessed: string; picked: string }> = {
  bug: { get guessed() { return i18n.t("interface:soundsLikeABug"); }, get picked() { return i18n.t("interface:aBugThen"); } },
  suggestion: { get guessed() { return i18n.t("interface:soundsLikeAnIdea"); }, get picked() { return i18n.t("interface:anIdeaThen"); } },
  question: { get guessed() { return i18n.t("interface:soundsLikeAQuestion"); }, get picked() { return i18n.t("interface:aQuestionThen"); } },
};

function replyLine(kind: FeedbackKind, guessed: boolean): ReactNode {
  const name = guessed ? NAMES[kind].guessed : NAMES[kind].picked;
  if (kind === "bug") {
    return (
      <>
        {name}{" "}
        <strong className="font-semibold text-[var(--accent-green-text)]">
          {i18n.t("interface:mostBugsAreFixedWithinADayAlt")}
        </strong>{" "}
        {i18n.t("interface:hereSTheIssueItOpens")}
      </>
    );
  }
  return kind === "suggestion" ? (
    <>{name} {i18n.t("interface:itStartsAGithubDiscussionWhereOthers")}</>
  ) : (
    <>{name} {i18n.t("interface:itStartsAQADiscussionAnyone")}</>
  );
}

export function FeedbackReply({
  option,
  guessed,
  title,
  meta,
  onPick,
}: {
  option: FeedbackKindOption;
  guessed: boolean;
  title: string;
  meta: string;
  onPick: (kind: FeedbackKind) => void;
}) {
  const tr = useCoreText();
  return (
    <>
      <FeedbackBotMessage>
        {replyLine(option.value, guessed)}
      </FeedbackBotMessage>
      <div className="ml-[34px] max-w-[540px] overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)]/50">
        <div className="px-3.5 py-3">
          <p className="flex items-center gap-1.5 text-[11.5px] text-[var(--text-muted)]">
            {option.target === "issue" ? (
              <CircleDot size={13} strokeWidth={2} className="shrink-0" />
            ) : (
              <MessagesSquare size={13} strokeWidth={2} className="shrink-0" />
            )}
            {tr("interface:opensAsA")} {option.where}
          </p>
          <p className="mt-1.5 break-words text-[14px] font-semibold leading-snug text-[var(--text-primary)]">
            {title}
          </p>
          <p className="mt-1 text-[11.5px] text-[var(--text-muted)]">{tr("interface:yourWholeMessagePlus")} {meta}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 border-t border-[var(--border)] bg-[var(--bg-primary)]/40 px-3.5 py-2.5">
          <span className="text-[11.5px] text-[var(--text-muted)]">{tr("interface:notRight")}</span>
          <FeedbackKindPicker choices={FEEDBACK_KINDS} value={option.value} onPick={onPick} />
          <span className="flex-1" />
          <button
            type="submit"
            disabled={!title}
            className={`${BTN_PRIMARY} flex shrink-0 items-center gap-1.5`}
          >
            {SUBMIT_LABEL[option.target]}
            <ExternalLink size={12} strokeWidth={2} />
          </button>
        </div>
      </div>
    </>
  );
}
