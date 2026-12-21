import { useCoreText } from "../../i18n";
import { HelpCircleIcon, StopIcon, ZapIcon } from "../icons";
import { ModeButton } from "./ModeButton";

// `portConflict` uses "" as the unset/picker value and "ask" as the equivalent
// stored default. These two helpers own that convention so callers never
// special-case it.
export function toPickerValue(stored?: string): string {
  return stored && stored !== "ask" ? stored : "";
}

export function isExplicitPolicy(value: string): value is "free" | "fail" {
  return value === "free" || value === "fail";
}

interface PortConflictPickerProps {
  value: string;
  onChange: (value: string) => void;
  // "run" for actions, "start" for services — tunes the labels/hints.
  verb?: "run" | "start";
}

export function PortConflictPicker({
  value,
  onChange,
  verb = "run",
}: PortConflictPickerProps) {
  const tr = useCoreText();
  const current = value || "ask";
  const hint =
    current === "free"
      ? tr("services:free" + verb)
      : current === "fail"
        ? tr("services:fail" + verb)
        : tr("services:asksBeforeFreeingThePort");
  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-3">
        <span className="text-[13px] font-medium text-[var(--text-primary)]">
          {tr("services:whenThePortIsBusy")}
        </span>
        <span className="text-[12px] text-[var(--text-muted)]">{hint}</span>
      </div>
      <div className="grid grid-cols-3 gap-1 rounded-lg bg-[var(--bg-secondary)] p-1">
        <ModeButton
          active={current === "ask"}
          icon={<HelpCircleIcon />}
          title={tr("services:ask")}
          onClick={() => onChange("")}
        />
        <ModeButton
          active={current === "free"}
          icon={<ZapIcon />}
          title={tr("services:freeIt")}
          onClick={() => onChange("free")}
        />
        <ModeButton
          active={current === "fail"}
          icon={<StopIcon />}
          title={verb === "start" ? tr("services:donTStart") : tr("services:donTRunMore")}
          onClick={() => onChange("fail")}
        />
      </div>
    </div>
  );
}
