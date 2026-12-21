import { useCoreText } from "../../i18n";
export function BetaBadge() {
  const tr = useCoreText();
  return (
    <span
      title={tr("interface:inBetaItMayChangeAndCan")}
      className="inline-flex shrink-0 items-center rounded bg-[var(--accent-amber)]/15 px-1 text-[10px] font-medium leading-4 text-[var(--accent-amber-text)]"
    >
      {tr("settings:beta")}
    </span>
  );
}
