import { useCoreText } from "../../i18n";
export type FindScope = "chat" | "all";

// Whether find looks in this chat or in every chat of the project.
export function ConversationFindScope({
  scope,
  label,
  count,
  onScope,
}: {
  scope: FindScope;
  /** The project's name as shown. */
  label: string;
  /** Matches in this chat, when the row doesn't already say it. */
  count: number | null;
  onScope: (scope: FindScope) => void;
}) {
  const tr = useCoreText();
  const option = (value: FindScope, text: string) => (
    <button
      type="button"
      role="radio"
      aria-checked={scope === value}
      onClick={() => onScope(value)}
      className={`min-w-0 max-w-56 truncate rounded-md px-2 py-0.5 text-xs transition-colors ${
        scope === value
          ? "bg-[var(--bg-active)] font-medium text-[var(--text-primary)]"
          : "text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-secondary)]"
      }`}
    >
      {text}
    </button>
  );
  return (
    <div role="radiogroup" aria-label={tr("terminal:findIn")} className="order-last flex w-full min-w-0 items-center gap-0.5 pt-1 @lg:order-none @lg:mx-1 @lg:w-auto @lg:shrink-0 @lg:pt-0">
      {option("chat", count === null ? tr("terminal:convThisChat") : tr("terminal:convThisCount", { count }))}
      {option("all", tr("terminal:convAll", { label }))}
    </div>
  );
}
