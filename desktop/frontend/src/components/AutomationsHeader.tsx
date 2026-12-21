import { i18n, useCoreText } from "../i18n";
import { Clock } from "lucide-react";
import type { ContentZoom } from "../hooks/useContentZoom";
import { GLOBAL_COLUMN, GlobalPageHeader } from "./GlobalPageHeader";
import { PlusIcon } from "./icons";
import type { JobListFilter } from "./project-detail/jobs/useJobListFilter";
import { BTN_PRIMARY, BTN_SECONDARY } from "./ui/buttons";
import { PageHeader } from "./ui/PageHeader";
import { SegmentedControl } from "./ui/SegmentedControl";
import { ZoomControl } from "./ui/ZoomControl";

export type AutomationsViewMode = "list" | "week";

const VIEW_OPTIONS = [
  { value: "list" as const, get label() { return i18n.t("workflow:list"); }, get tooltip() { return i18n.t("workflow:everyAutomationAsAFeedNewestActivity"); } },
  { value: "week" as const, get label() { return i18n.t("workflow:weekView"); }, get tooltip() { return i18n.t("workflow:whenEachAutomationFiresAcrossTheWeek"); } },
];

interface AutomationsHeaderProps {
  // Showing one project's jobs rather than every project's.
  scoped: boolean;
  hasJobs: boolean;
  unreadCount: number;
  view: AutomationsViewMode;
  onViewChange: (view: AutomationsViewMode) => void;
  // How many rows each filter keeps, and the one the list shows.
  filterCounts: Record<JobListFilter, number>;
  filter: JobListFilter;
  onFilterChange: (filter: JobListFilter) => void;
  zoom: ContentZoom;
  onMarkAllSeen: () => void;
  onNewJob: () => void;
}

function summary(scoped: boolean, unreadCount: number, view: AutomationsViewMode, filter: JobListFilter): string {
  if (view === "list" && filter === "needs") return i18n.t("workflow:theAutomationsWaitingForYourAnswer");
  if (view === "list" && filter === "failed") return i18n.t("workflow:theAutomationsWhoseLastRunFailed");
  if (unreadCount > 0) {
    return i18n.t("workflow:unread", { count: unreadCount });
  }
  if (view === "week") {
    return scoped
      ? i18n.t("workflow:whenThisProjectSAutomationsFireAcross")
      : i18n.t("workflow:whenEveryAutomationFiresAcrossTheWeek");
  }
  return scoped
    ? i18n.t("workflow:theAutomationsThatRunInThisProject")
    : i18n.t("workflow:everyAutomationAcrossYourProjectsInOne");
}

const FILTERS: { value: JobListFilter; label: string; countTone?: string; tooltip?: string }[] = [
  { value: "all", get label() { return i18n.t("workflow:all"); } },
  {
    value: "needs",
    get label() { return i18n.t("workflow:needsYou"); },
    countTone: "text-[var(--accent-amber)]",
    get tooltip() { return i18n.t("workflow:onlyTheAutomationsWaitingForYourAnswer"); },
  },
  {
    value: "failed",
    get label() { return i18n.t("workflow:failed"); },
    countTone: "text-[var(--accent-red-text)]",
    get tooltip() { return i18n.t("workflow:onlyTheAutomationsWhoseLastRunFailed"); },
  },
];

const count = (n: number, tone = "text-[var(--text-muted)]") => (
  <span className={`ml-1.5 tabular-nums ${tone}`}>{n}</span>
);

export function AutomationsHeader({
  scoped,
  hasJobs,
  unreadCount,
  view,
  onViewChange,
  filterCounts,
  filter,
  onFilterChange,
  zoom,
  onMarkAllSeen,
  onNewJob,
}: AutomationsHeaderProps) {
  const tr = useCoreText();
  // The reader zoom stays on ⌘+ / ⌘− in the list; its stepper shows there only
  // once the list is zoomed, so it can be put back.
  const showZoom = hasJobs && (view === "week" || zoom.percent !== 100);
  const filters = FILTERS.filter((f) => f.value === "all" || filterCounts[f.value] > 0).map((f) => ({
    value: f.value,
    label: (
      <>
        {f.label}
        {count(filterCounts[f.value], f.countTone)}
      </>
    ),
    tooltip: f.tooltip,
  }));
  const header = {
    title: tr("workflow:automations"),
    icon: scoped ? Clock : undefined,
    description: summary(scoped, unreadCount, view, filter),
    actions: (
      <>
        {unreadCount > 0 && (
          <button type="button" onClick={onMarkAllSeen} className={`${BTN_SECONDARY} whitespace-nowrap`}>
            {tr("workflow:markAllRead")}
          </button>
        )}
        <button
          type="button"
          onClick={onNewJob}
          className={`${BTN_PRIMARY} flex items-center gap-1.5 whitespace-nowrap`}
        >
          <PlusIcon />
          {tr("workflow:newAutomation")}
        </button>
      </>
    ),
  };

  return (
    <div className="shrink-0">
      {scoped ? (
        <PageHeader {...header} className="pt-5" />
      ) : (
        <GlobalPageHeader {...header} />
      )}
      {hasJobs && (
        <div className={`mt-4 flex items-center gap-2 ${scoped ? "" : GLOBAL_COLUMN}`}>
          {view === "list" && filters.length > 1 && (
            <>
              <span className="text-[12px] text-[var(--text-muted)]">{tr("workflow:show")}</span>
              <SegmentedControl value={filter} options={filters} onChange={onFilterChange} ariaLabel={tr("workflow:show")} />
            </>
          )}
          <div className="ml-auto flex items-center gap-2">
            {showZoom && (
              <ZoomControl
                percent={zoom.percent}
                onZoomIn={zoom.zoomIn}
                onZoomOut={zoom.zoomOut}
                onReset={zoom.zoomReset}
                canZoomIn={zoom.canZoomIn}
                canZoomOut={zoom.canZoomOut}
              />
            )}
            <SegmentedControl value={view} options={VIEW_OPTIONS} onChange={onViewChange} ariaLabel={tr("workflow:automationsView")} />
          </div>
        </div>
      )}
    </div>
  );
}
