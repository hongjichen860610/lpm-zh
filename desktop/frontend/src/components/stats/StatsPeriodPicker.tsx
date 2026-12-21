import { i18n, useCoreText } from "../../i18n";
const PERIODS = [
  { days: 1, get label() { return i18n.t("workflow:today"); } },
  { days: 7, get label() { return i18n.t("workflow:7Days"); } },
  { days: 30, get label() { return i18n.t("workflow:30Days"); } },
  { days: 0, get label() { return i18n.t("workflow:allTime"); } },
] as const;

interface StatsPeriodPickerProps {
  days: number;
  onChange: (days: number) => void;
}

export function StatsPeriodPicker({ days, onChange }: StatsPeriodPickerProps) {
  const tr = useCoreText();
  return (
    <div
      role="group"
      aria-label={tr("workflow:period")}
      className="flex h-8 items-center rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-0.5"
    >
      {PERIODS.map((period) => (
        <button
          key={period.days}
          type="button"
          aria-pressed={days === period.days}
          onClick={() => period.days !== days && onChange(period.days)}
          className={`h-full rounded-md px-3 text-xs font-medium transition-colors duration-[120ms] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent-blue)] ${
            days === period.days
              ? "bg-[var(--bg-active)] text-[var(--text-primary)]"
              : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          }`}
        >
          {period.label}
        </button>
      ))}
    </div>
  );
}
