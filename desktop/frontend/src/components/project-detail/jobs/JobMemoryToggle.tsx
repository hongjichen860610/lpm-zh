import { useCoreText } from "../../../i18n";
import { BrainIcon } from "../../icons";
import { Tooltip } from "../../ui/Tooltip";

// Whether each run of an AI prompt job picks up where the earlier ones left off.
// A read-only run can't save what it did, so it has nothing to remember.
export function JobMemoryToggle({
  value,
  readOnly,
  onChange,
}: {
  value: boolean;
  readOnly: boolean;
  onChange: (value: boolean) => void;
}) {
  const tr = useCoreText();
  const on = value && !readOnly;
  const hint = readOnly
    ? tr("workflow:aReadOnlyRunCanTSave")
    : on
      ? tr("workflow:eachRunReadsWhatEarlierRunsDid")
      : tr("workflow:eachRunStartsFreshWithoutWhatEarlier");
  return (
    <Tooltip content={hint} side="bottom">
      <button
        type="button"
        onClick={() => onChange(!value)}
        disabled={readOnly}
        aria-pressed={on}
        aria-label={tr("workflow:rememberEarlierRuns")}
        className={`flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)]/40 px-2.5 py-1.5 text-[12.5px] transition-colors disabled:cursor-default disabled:opacity-50 enabled:hover:bg-[var(--bg-hover)] enabled:hover:text-[var(--text-primary)] ${
          on ? "text-[var(--text-secondary)]" : "text-[var(--text-muted)]"
        }`}
      >
        <span className={on ? "text-[var(--accent-cyan-text)]" : "text-[var(--text-muted)]"}>
          <BrainIcon size={13} />
        </span>
        {tr("workflow:memory")}
      </button>
    </Tooltip>
  );
}
