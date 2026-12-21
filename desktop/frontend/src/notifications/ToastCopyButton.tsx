import { useCoreText } from "../i18n";
import { Check, Copy } from "lucide-react";
import { copyToClipboard } from "../copyToClipboard";
import { useConfirmFlash } from "../hooks/useConfirmFlash";

export function ToastCopyButton({ text, label }: { text: string; label?: string }) {
  const tr = useCoreText();
  const [copied, flashCopied] = useConfirmFlash();

  const copy = async () => {
    if (await copyToClipboard(text)) flashCopied();
  };

  return (
    <button type="button" className="toast-button" onClick={() => void copy()}>
      {copied ? <Check size={13} aria-hidden /> : <Copy size={13} aria-hidden />}
      {copied ? tr("terminal:copied") : label ?? tr("terminal:copyError")}
    </button>
  );
}
