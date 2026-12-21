import { useCoreText } from "../../i18n";
import { useCompactChat } from "../../conversation/chatDensity";

// Above what came in since the reader last looked; a hairline in the compact chat.
export function ConversationNewDivider() {
  const tr = useCoreText();
  const compact = useCompactChat();
  return (
    <div
      role="separator"
      aria-label={tr("terminal:newSinceYouLastLooked")}
      className={`flex items-center gap-2 font-semibold text-[var(--accent-blue)] ${compact ? "h-3 text-[10px]" : "text-[11px]"}`}
    >
      <span
        className={`h-px flex-1 ${compact ? "bg-[color-mix(in_srgb,var(--accent-blue)_50%,transparent)]" : "bg-[var(--accent-blue)]"}`}
      />
      {tr("terminal:new")}
    </div>
  );
}
