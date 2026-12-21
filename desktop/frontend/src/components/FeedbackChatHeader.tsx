import { useCoreText } from "../i18n";
import { XIcon } from "./icons";
import { BTN_SECONDARY_SM } from "./ui/buttons";

export function FeedbackChatHeader({
  onStartOver,
  onClose,
}: {
  onStartOver?: () => void;
  onClose: () => void;
}) {
  const tr = useCoreText();
  return (
    <header className="flex shrink-0 items-center gap-3 border-b border-[var(--border)] py-3.5 pl-5 pr-4">
      <span
        aria-hidden="true"
        className="relative flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[11px] bg-[var(--text-primary)] text-[12px] font-bold tracking-[-0.03em] text-[var(--bg-primary)]"
      >
        lpm
        <span className="absolute -bottom-0.5 -right-0.5 h-[11px] w-[11px] rounded-full border-2 border-[var(--bg-primary)] bg-[var(--accent-green)]" />
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="text-[15px] font-semibold tracking-tight text-[var(--text-primary)]">
          {tr("interface:sendFeedbackToTheLpmTeam")}
        </h2>
        <p className="mt-0.5 text-[12px] text-[var(--accent-green-text)]">
          {tr("interface:mostBugsAreFixedWithinADay")}
        </p>
      </div>
      {onStartOver && (
        <button type="button" onClick={onStartOver} className={BTN_SECONDARY_SM}>
          {tr("interface:startOver")}
        </button>
      )}
      <button
        type="button"
        onClick={onClose}
        aria-label={tr("navigation:close")}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
      >
        <XIcon />
      </button>
    </header>
  );
}
