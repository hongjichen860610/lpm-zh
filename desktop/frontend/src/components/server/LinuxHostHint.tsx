import { useCoreText } from "../../i18n";
// The other way to add a server, offered where someone is about to open one
// folder of it: an SSH project per folder adds up on a server that holds several.
export function LinuxHostHint({ disabled = false, onSetUp }: { disabled?: boolean; onSetUp: () => void }) {
  const tr = useCoreText();
  return (
    <p className="mt-2 text-[11px] leading-relaxed text-[var(--text-muted)]">
      {tr("interface:keepingSeveralProjectsOnThisServer")}{" "}
      <button
        type="button"
        onClick={onSetUp}
        disabled={disabled}
        className="font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline disabled:pointer-events-none disabled:opacity-60"
      >
        {tr("interface:setItUpAsALinuxHost")}
      </button>{" "}
      {tr("interface:instead")}
    </p>
  );
}
