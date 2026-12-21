import { i18n, useCoreText } from "../../../i18n";
import { jobOption } from "../../../i18n/jobText";
import { SegmentedControl } from "../../ui/SegmentedControl";
import { RowSelect } from "./RowSelect";
import { NamePicker } from "./NamePicker";
import { IssueEventRows } from "./IssueEventRows";
import { Card, Row, TIME_INPUT_CLASS } from "./JobFormRows";
import { branchesOf } from "./eventChoices";
import { useAppStore } from "../../../store/app";
import { peerSlugOf, stripMarker } from "../../../peer/markers";
import type { JobDraft } from "../../../jobsFormat";
import {
  EVENT_NOTES,
  EVENT_OPTIONS,
  eventLimitOptions,
  isIssueEvent,
  splitNames,
  type JobEventKind,
} from "../../../jobsEvents";

type NamesField = "eventBranches" | "eventServices" | "eventFrom";

interface Names {
  label: string;
  field: NamesField;
  any: string;
  noun: string;
}

const BRANCHES: Omit<Names, "label" | "any"> = { field: "eventBranches", noun: "branch" };

const NAMES: Partial<Record<JobEventKind, Names>> = {
  ciFailed: { get label() { return i18n.t("workflow:branches"); }, ...BRANCHES, get any() { return i18n.t("workflow:anyBranch"); } },
  prReviewed: { get label() { return i18n.t("workflow:into"); }, ...BRANCHES, get any() { return i18n.t("workflow:anyBranch"); } },
  prOpened: { get label() { return i18n.t("workflow:into"); }, ...BRANCHES, get any() { return i18n.t("workflow:anyBranch"); } },
  serviceCrashed: { get label() { return i18n.t("workflow:services"); }, field: "eventServices", get any() { return i18n.t("workflow:anyService"); }, noun: "service" },
  agentFinished: { get label() { return i18n.t("workflow:in"); }, field: "eventFrom", get any() { return i18n.t("workflow:thisProject"); }, noun: "project" },
};

const MAIL: { label: string; field: "eventSearch" | "eventAccount"; placeholder: string }[] = [
  { get label() { return i18n.t("workflow:matching"); }, field: "eventSearch", get placeholder() { return i18n.t("workflow:anyEmail"); } },
  { get label() { return i18n.t("workflow:account"); }, field: "eventAccount", get placeholder() { return i18n.t("workflow:anyAccount"); } },
];

const TEXT_CLASS = `${TIME_INPUT_CLASS} min-w-0 flex-1 placeholder:text-[var(--text-muted)]`;

// What starts a job instead of the clock, the names it listens to (picked from
// the project's branches, services and labels, or typed), an email's search
// and account, and how often one may start it. `project` is the one project
// the job runs in, `host` the paired computer it lives on.
export function EventScheduleRows({
  draft,
  patch,
  problem,
  project,
  host,
  canDuplicate,
}: {
  draft: JobDraft;
  patch: (values: Partial<JobDraft>) => void;
  problem: string | null;
  project?: string;
  host?: string;
  canDuplicate: boolean;
}) {
  const tr = useCoreText();
  const projects = useAppStore((s) => s.projects);
  const info = project ? projects.find((p) => p.name === project) : undefined;
  const root = info?.root ?? "";
  const names = NAMES[draft.eventOn];

  // The names the job's own computer knows them by.
  const load = (field: NamesField): (() => Promise<string[]>) | undefined => {
    if (field === "eventFrom") {
      const own = projects.filter((p) => !p.parentName && (peerSlugOf(p.name) ?? undefined) === host);
      return () => Promise.resolve(own.map((p) => stripMarker(p.name)));
    }
    if (!info) return undefined;
    if (field === "eventServices") return () => Promise.resolve(info.allServices.map((s) => s.name));
    return () => branchesOf(info.root);
  };

  const setEvent = (on: JobEventKind) => {
    const next: Partial<JobDraft> = { eventOn: on };
    // An issue's work goes on a branch named from it.
    if (isIssueEvent(on) && !isIssueEvent(draft.eventOn) && canDuplicate && draft.duplicateMode === "none") {
      next.duplicateMode = "worktree";
    }
    patch(next);
  };

  return (
    <>
      <Card>
        <Row label={tr("workflow:event")}>
          <RowSelect
            ariaLabel={tr("workflow:event")}
            value={draft.eventOn}
            onChange={(on) => setEvent(on as JobEventKind)}
            options={EVENT_OPTIONS.map(jobOption)}
          />
        </Row>
        {names && (
          <Row label={names.label}>
            <NamePicker
              key={`${draft.eventOn}-${project ?? ""}`}
              ariaLabel={names.label}
              value={splitNames(draft[names.field])}
              onChange={(picked) => patch({ [names.field]: picked.join(", ") } as Partial<JobDraft>)}
              anyLabel={names.any}
              noun={names.noun}
              load={load(names.field)}
            />
          </Row>
        )}
        {draft.eventOn === "mailReceived" &&
          MAIL.map((filter) => (
            <Row key={filter.field} label={filter.label}>
              <input
                aria-label={filter.label}
                value={draft[filter.field]}
                placeholder={filter.placeholder}
                spellCheck={false}
                autoCapitalize="off"
                autoCorrect="off"
                onChange={(e) => patch({ [filter.field]: e.target.value } as Partial<JobDraft>)}
                className={TEXT_CLASS}
              />
            </Row>
          ))}
        {isIssueEvent(draft.eventOn) && (
          <IssueEventRows
            draft={draft}
            patch={patch}
            project={project}
            root={root}
            host={host}
            canDuplicate={canDuplicate}
          />
        )}
        <Row label={tr("workflow:atMost")}>
          <SegmentedControl
            variant="subtle"
            ariaLabel={tr("workflow:atMost")}
            value={draft.eventAtMost}
            onChange={(eventAtMost) => patch({ eventAtMost })}
            options={eventLimitOptions(draft.eventOn).map(jobOption)}
          />
        </Row>
      </Card>
      <p className="mt-2 px-1 text-[12px] leading-snug text-[var(--text-muted)]">{EVENT_NOTES[draft.eventOn]}</p>
      {problem && (
        <p className="mt-1 px-1 text-[12px] leading-snug text-[var(--accent-amber-text)]">{problem}</p>
      )}
    </>
  );
}
