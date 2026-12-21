import { i18n, useCoreText } from "../../i18n";
import type { BoardCardLayout, CardTitle } from "../../boardCardLayout";
import { DETAIL_TOGGLES, RowLayoutToggleRow } from "../RowLayoutToggleRow";
import { SegmentedControl } from "../ui/SegmentedControl";

type Options = Pick<BoardCardLayout, "title" | "hideDefaultBranch" | "prStateWord" | "checksOnlyFailing" | "linkNames">;

interface BoardCardLayoutOptionsProps {
  options: Options;
  onTitle: (title: CardTitle) => void;
  onChange: (patch: Partial<Omit<Options, "title">>) => void;
}

const TITLES: { value: CardTitle; label: string }[] = [
  { value: "project", get label() { return i18n.t("workflow:project"); } },
  { value: "task", get label() { return i18n.t("workflow:task"); } },
];

/** What a card is named by, and how some of its details read. Changes are
 *  counted as the sidebar counts them, since both read the same numbers. */
export function BoardCardLayoutOptions({ options, onTitle, onChange }: BoardCardLayoutOptionsProps) {
  const tr = useCoreText();
  return (
    <div className="grid grid-cols-2 gap-x-8 gap-y-1 rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] px-3.5 py-2">
      <div className="flex min-h-8 items-center justify-between gap-3 text-[12.5px] text-[var(--text-secondary)]">
        {tr("workflow:cardTitle")}
        <SegmentedControl ariaLabel={tr("workflow:cardTitle")} value={options.title} options={TITLES} onChange={onTitle} />
      </div>
      {DETAIL_TOGGLES.map(({ key, label }) => (
        <RowLayoutToggleRow key={key} label={label} enabled={options[key]} onChange={(on) => onChange({ [key]: on })} />
      ))}
    </div>
  );
}
