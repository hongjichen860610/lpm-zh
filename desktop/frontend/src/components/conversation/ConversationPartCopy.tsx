import { useCoreText } from "../../i18n";
import { Check, Copy } from "lucide-react";
import { copyToClipboard } from "../../copyToClipboard";
import { useConfirmFlash } from "../../hooks/useConfirmFlash";

// Copies a part whole, folded or not, and shows a check for a moment.
export function ConversationPartCopy({ text, label }: { text: string; label: string }) {
  const tr = useCoreText();
  const [copied, flash] = useConfirmFlash();
  return (
    <button
      type="button"
      onClick={() => void copyToClipboard(text).then((ok) => ok && flash())}
      title={`Copy ${label.toLowerCase()}`}
      aria-label={copied ? tr("terminal:copied") : `Copy ${label.toLowerCase()}`}
      className={`-my-1 flex size-6 shrink-0 items-center justify-center rounded hover:bg-[var(--bg-hover)] ${copied ? "text-[var(--accent-green-text)]" : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"}`}
    >
      {copied ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
    </button>
  );
}
