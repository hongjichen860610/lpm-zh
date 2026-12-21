import { i18n, useCoreText } from "../../i18n";
import { useEffect, useRef } from "react";
import { CornerDownLeft } from "lucide-react";
import { useTalkStore } from "../../store/talk";
import { talkPlanParts, talkPlanReady, talkProjectLabel, type TalkPlan, type TalkProjectOption } from "../../talk/plan";
import { BTN_PRIMARY, BTN_QUIET, BTN_SECONDARY } from "../ui/buttons";
import { FLOATING_CARD } from "../ui/floatingCard";
import { TALK_CANDIDATES_SHOWN } from "./TalkCandidates";
import { TalkCardHeader } from "./TalkCardHeader";
import { TalkHeard } from "./TalkHeard";
import { TalkPartRows } from "./TalkPartRows";
import { TalkPlanRows } from "./TalkPlanRows";

function footNote(plan: TalkPlan, projects: TalkProjectOption[]): string {
  if (plan.kind === "agent" && plan.when === "at") {
    return plan.project ? i18n.t("connected:savesAnAutomationInProject", { project: talkProjectLabel(plan.project, projects) }) : i18n.t("connected:savesAnAutomation");
  }
  if (plan.kind === "send" && plan.when === "done") return i18n.t("connected:waitsForTheAgentToFinishIts");
  if (plan.kind === "send" && plan.when === "at") return i18n.t("connected:waitsInSendLaterUntilThen");
  if (plan.kind === "todo") return i18n.t("connected:keptForLaterNothingRuns");
  if (plan.kind === "parts") return i18n.t("connected:runsInOrderNothingRunsUntilYou");
  return i18n.t("connected:nothingRunsUntilYouApprove");
}

// The card's heading for what the plan does, before, while and after it runs.
function cardTitle(plan: TalkPlan, running: boolean, stuck: boolean): { title: string; subtitle: string } {
  if (stuck) return { title: i18n.t("connected:thePlanStopped"), subtitle: i18n.t("connected:tryThatStepAgainSkipItOr") };
  if (plan.kind === "todo") {
    return { title: running ? i18n.t("connected:savingTheToDo") : i18n.t("connected:saveThisToDo"), subtitle: i18n.t("connected:changeAnythingBeforeItSSaved") };
  }
  if (running) return { title: i18n.t("connected:runningThePlan"), subtitle: i18n.t("connected:eachStepShowsHowItWent") };
  if (plan.kind === "parts") {
    return { title: i18n.t("connected:runTheseTotalThings", { total: plan.parts?.length ?? 0 }), subtitle: i18n.t("connected:changeAnythingBeforeItRuns") };
  }
  return { title: plan.todo ? i18n.t("connected:runThisToDo") : i18n.t("connected:runThisPlan"), subtitle: i18n.t("connected:changeAnythingBeforeItRuns") };
}

// The first new agent still asking which project, and the projects it could mean.
function asking(plan: TalkPlan, candidates: string[]): { part?: number; candidates: string[] } | null {
  if (plan.kind !== "parts") return plan.kind === "agent" && !plan.project && candidates.length ? { candidates } : null;
  const i = talkPlanParts(plan).findIndex((p) => p.kind === "agent" && !p.project && (p.candidates?.length ?? 0) > 0);
  return i < 0 ? null : { part: i, candidates: plan.parts![i].candidates! };
}

const typing = (el: EventTarget) =>
  el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || (el instanceof HTMLElement && el.isContentEditable);

// The plan as rows, every part of it changeable where it stands, and the one
// button that runs it. Nothing happens before Approve; a step that stops the
// run is tried again or skipped from here.
export function TalkPlanCard() {
  const tr = useCoreText();
  const plan = useTalkStore((s) => s.plan);
  const projects = useTalkStore((s) => s.projects);
  const candidates = useTalkStore((s) => s.candidates);
  const changed = useTalkStore((s) => s.changed);
  const phase = useTalkStore((s) => s.phase);
  const stuck = useTalkStore((s) => s.stuck !== null);
  const { approve, close, edit, retry, skip } = useTalkStore.getState();
  const cardRef = useRef<HTMLElement>(null);
  const running = phase === "running";

  // Return and Escape are the card's only while focus is in it. It takes focus
  // as it appears, when the sentence's field that held it has just gone.
  useEffect(() => {
    const held = document.activeElement;
    if (!held || held === document.body) cardRef.current?.focus();
  }, []);

  useEffect(() => {
    if (stuck) cardRef.current?.focus();
  }, [stuck]);

  if (!plan) return null;

  const refocus = () => cardRef.current?.focus();
  const later = (plan.kind === "agent" || plan.kind === "send") && plan.when === "at";
  const heading = cardTitle(plan, running, stuck);
  const go = stuck ? retry : approve;
  const subtitle = !running && changed ? changed : heading.subtitle;

  return (
    <section
      ref={cardRef}
      tabIndex={-1}
      aria-labelledby="talk-plan-title"
      className={`${FLOATING_CARD} outline-none`}
      onKeyDown={(e) => {
        if (running && !stuck) return;
        if (e.key === "Escape") {
          e.preventDefault();
          close();
        } else if (e.key === "Enter" && e.target === e.currentTarget) {
          e.preventDefault();
          void go();
        } else if (!stuck && /^[1-9]$/.test(e.key) && !typing(e.target) && !e.metaKey && !e.ctrlKey && !e.altKey) {
          const ask = asking(plan, candidates);
          const project = ask?.candidates.slice(0, TALK_CANDIDATES_SHOWN)[Number(e.key) - 1];
          if (!ask || !project) return;
          e.preventDefault();
          edit({ project }, ask.part);
          refocus();
        }
      }}
    >
      <TalkCardHeader id="talk-plan-title" tile="rest" title={heading.title} subtitle={subtitle} />
      <TalkHeard fixed={running} />
      {plan.kind === "parts" ? (
        <TalkPartRows plan={plan} onPicked={refocus} />
      ) : (
        <TalkPlanRows plan={plan} candidates={candidates} onPicked={refocus} />
      )}
      {(!running || stuck) && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="min-w-0 flex-[1_1_200px] text-[11px] text-[var(--text-muted)]">
            {stuck ? tr("connected:nothingAfterThisStepHasRun") : footNote(plan, projects)}
          </span>
          <button type="button" onClick={close} className={BTN_QUIET}>
            {stuck ? tr("connected:close") : tr("connected:cancel")}
          </button>
          {stuck && (
            <button type="button" onClick={() => void skip()} className={BTN_SECONDARY}>
              {tr("connected:skip")}
            </button>
          )}
          <button
            type="button"
            disabled={!stuck && !talkPlanReady(plan)}
            onClick={() => void go()}
            className={`${BTN_PRIMARY} flex items-center gap-2`}
            title="Return"
          >
            {stuck ? tr("connected:retry") : later ? tr("connected:schedule") : plan.kind === "todo" ? tr("connected:save") : tr("connected:approve")}
            <CornerDownLeft size={12} aria-hidden className="opacity-60" />
          </button>
        </div>
      )}
    </section>
  );
}
