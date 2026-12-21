import { useCoreText } from "../i18n";
import { Columns2, Rows2 } from "lucide-react";
import { SwitchRow } from "./SwitchRow";
import { SegmentedControl } from "./ui/SegmentedControl";
import { MAX_SIDE_BY_SIDE, type SideBySideLayout } from "../sideBySide";

const LAYOUTS = [
  { value: "columns", label: "git:columns" },
  { value: "rows", label: "git:rows" },
] as const;

interface SideBySideOptionProps {
  enabled: boolean;
  onEnabledChange: (enabled: boolean) => void;
  layout: SideBySideLayout;
  onLayoutChange: (layout: SideBySideLayout) => void;
}

export function SideBySideOption({
  enabled,
  onEnabledChange,
  layout,
  onLayoutChange,
}: SideBySideOptionProps) {
  const tr = useCoreText();
  const rows = layout === "rows";
  return (
    <>
      <SwitchRow
        checked={enabled}
        onChange={onEnabledChange}
        icon={rows ? <Rows2 size={18} /> : <Columns2 size={18} />}
        title={tr("git:sideBySide")}
        description={tr("git:layoutHelp", { direction: rows ? tr("git:vertical") : tr("git:horizontal"), max: MAX_SIDE_BY_SIDE })}
      />
      {enabled && (
        <div className="flex items-center justify-between gap-3 pb-3 pl-[60px] pr-4">
          <span className="text-[12px] text-[var(--text-muted)]">{tr("git:splitInto")}</span>
          <SegmentedControl
            value={layout}
            options={LAYOUTS.map((o) => ({ ...o, label: tr(o.label) }))}
            onChange={onLayoutChange}
            ariaLabel={tr("git:sideLayout")}
          />
        </div>
      )}
    </>
  );
}
