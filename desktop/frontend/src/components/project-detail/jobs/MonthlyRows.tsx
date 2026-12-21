import { useCoreText } from "../../../i18n";
import { SegmentedControl } from "../../ui/SegmentedControl";
import { MonthDayGrid } from "./MonthDayGrid";
import { RowSelect } from "./RowSelect";
import { Row } from "./JobFormRows";
import type { JobDraft } from "../../../jobsFormat";
import { NTH_WORDS, nthOfLabel, type NthOf, type NthWord } from "../../../jobsScheduleRules";
import { WEEKDAYS } from "../../../weekdays";

const NTH_OF: NthOf[] = [...WEEKDAYS, "day", "weekday"];

// Which days of the month a monthly job runs on: picked dates, or a position
// such as "the first Monday".
export function MonthlyRows({
  draft,
  patch,
}: {
  draft: JobDraft;
  patch: (values: Partial<JobDraft>) => void;
}) {
  const tr = useCoreText();
  const byDates = draft.dayRule === "dates";
  const shortDate = draft.monthDates.some((d) => d > 28);

  return (
    <>
      <Row label={tr("workflow:pickBy")}>
        <SegmentedControl
          variant="subtle"
          ariaLabel={tr("workflow:pickBy")}
          value={draft.dayRule === "nth" ? "nth" : "dates"}
          onChange={(dayRule) => patch({ dayRule })}
          options={[
            { value: "dates", label: tr("workflow:dates") },
            { value: "nth", label: tr("workflow:dayOfWeek") },
          ]}
        />
      </Row>
      {byDates ? (
        <>
          <Row label={tr("workflow:on")} alignTop>
            <MonthDayGrid
              dates={draft.monthDates}
              last={draft.lastDay}
              onChange={({ dates, last }) => patch({ monthDates: dates, lastDay: last })}
            />
          </Row>
          {shortDate && (
            <Row label={tr("workflow:inShorterMonths")}>
              <RowSelect
                value={draft.shortMonths}
                onChange={(v) => patch({ shortMonths: v as JobDraft["shortMonths"] })}
                options={[
                  { value: "skip", label: tr("workflow:skipThatMonth") },
                  { value: "last", label: tr("workflow:runOnTheLastDay") },
                ]}
              />
            </Row>
          )}
        </>
      ) : (
        <Row label={tr("workflow:onThe")}>
          <span className="flex items-center gap-1">
            <RowSelect
              value={draft.nth}
              onChange={(v) => patch({ nth: v as NthWord })}
              options={NTH_WORDS.map((w) => ({ value: w, label: w }))}
            />
            <RowSelect
              value={draft.nthOf}
              onChange={(v) => patch({ nthOf: v as NthOf })}
              options={NTH_OF.map((of) => ({ value: of, label: nthOfLabel(of) }))}
            />
            <span className="text-[13px] text-[var(--text-muted)]">{tr("workflow:ofTheMonth")}</span>
          </span>
        </Row>
      )}
    </>
  );
}
