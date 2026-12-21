import { i18n, useCoreText } from "../../../i18n";
import { useCallback } from "react";
import { SegmentedControl } from "../../ui/SegmentedControl";
import { RowSelect } from "./RowSelect";
import { NamePicker } from "./NamePicker";
import { LinearConnectRow } from "./LinearConnectRow";
import { Row, TIME_INPUT_CLASS } from "./JobFormRows";
import { labelsOf } from "./eventChoices";
import { useGitHost } from "../../../gitForge";
import type { DuplicateMode, JobDraft } from "../../../jobsFormat";
import { splitNames, TRACKER_OPTIONS, type IssueTracker } from "../../../jobsEvents";

const RUNS_IN: { value: DuplicateMode; label: string }[] = [
  { value: "worktree", get label() { return i18n.t("workflow:aGitWorktreeNamedFromTheIssue"); } },
  { value: "copy", get label() { return i18n.t("workflow:aFreshCopy"); } },
  { value: "none", get label() { return i18n.t("workflow:theProjectItself"); } },
];

// An issue event's rows: where its issues are, the labels it listens for, a
// Linear team and key, and what the run works in.
export function IssueEventRows({
  draft,
  patch,
  project,
  root,
  host,
  canDuplicate,
}: {
  draft: JobDraft;
  patch: (values: Partial<JobDraft>) => void;
  project: string | undefined;
  root: string;
  host: string | undefined;
  canDuplicate: boolean;
}) {
  const tr = useCoreText();
  const forge = useGitHost(root, Boolean(root) && draft.eventTracker === "");
  const tracker: IssueTracker = draft.eventTracker || forge?.kind || "github";
  const loadLabels = useCallback(() => labelsOf(project, tracker, host), [project, tracker, host]);

  return (
    <>
      <Row label={tr("workflow:from")}>
        <SegmentedControl
          variant="subtle"
          ariaLabel={tr("workflow:from")}
          value={tracker}
          onChange={(eventTracker) => patch({ eventTracker })}
          options={TRACKER_OPTIONS}
        />
      </Row>
      {tracker === "linear" && <LinearConnectRow host={host} />}
      {draft.eventOn === "issueLabeled" && (
        <Row label={tr("workflow:label")}>
          <NamePicker
            key={tracker}
            ariaLabel={tr("workflow:label")}
            value={splitNames(draft.eventLabels)}
            onChange={(labels) => patch({ eventLabels: labels.join(", ") })}
            anyLabel={tr("workflow:pickALabel")}
            noun="label"
            load={project || tracker === "linear" ? loadLabels : undefined}
            required
          />
        </Row>
      )}
      {tracker === "linear" && (
        <Row label={tr("workflow:team")}>
          <input
            aria-label={tr("workflow:team")}
            value={draft.eventTeam}
            placeholder={tr("workflow:anyTeam")}
            spellCheck={false}
            autoCapitalize="characters"
            autoCorrect="off"
            onChange={(e) => patch({ eventTeam: e.target.value })}
            className={`${TIME_INPUT_CLASS} min-w-0 flex-1 placeholder:text-[var(--text-muted)]`}
          />
        </Row>
      )}
      {canDuplicate && (
        <Row label={tr("workflow:runsIn")}>
          <RowSelect
            ariaLabel={tr("workflow:runsIn")}
            value={draft.duplicateMode}
            onChange={(duplicateMode) => patch({ duplicateMode: duplicateMode as DuplicateMode })}
            options={RUNS_IN}
          />
        </Row>
      )}
    </>
  );
}
