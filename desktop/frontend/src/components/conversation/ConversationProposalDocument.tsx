import { useCoreText } from "../../i18n";
import { Copy, X } from "lucide-react";
import { PROPOSAL_LABEL, type ProposalState } from "../../conversation/proposal";
import { copyToClipboard } from "../../copyToClipboard";
import { Modal } from "../ui/Modal";
import { ConversationMarkdown } from "./ConversationMarkdown";

const ACTION =
  "flex h-7 w-7 items-center justify-center rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]";

// A proposed plan whole, on a page of its own, to read at length.
export function ConversationProposalDocument({
  plan,
  state,
  onClose,
}: {
  plan: string;
  state: ProposalState;
  onClose: () => void;
}) {
  const tr = useCoreText();
  return (
    <Modal
      open
      onClose={onClose}
      containerClassName="p-6"
      contentClassName="flex max-h-[85vh] w-[min(760px,90vw)] flex-col overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] text-[var(--text-primary)] shadow-2xl"
    >
      <div className="flex min-h-0 flex-col">
        <header className="flex items-center gap-2 border-b border-[var(--border)] px-5 py-3 text-[13px]">
          <span className="font-semibold">{tr("terminal:proposedPlan")}</span>
          <span className="min-w-0 flex-1 truncate text-[var(--text-muted)]">{PROPOSAL_LABEL[state]}</span>
          <button type="button" aria-label={tr("terminal:copyPlan")} title={tr("terminal:copy")} onClick={() => void copyToClipboard(plan)} className={ACTION}>
            <Copy size={14} aria-hidden="true" />
          </button>
          <button type="button" aria-label={tr("terminal:close")} title={tr("terminal:closeEsc")} onClick={onClose} className={ACTION}>
            <X size={15} aria-hidden="true" />
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5 text-sm">
          <ConversationMarkdown text={plan} answer />
        </div>
      </div>
    </Modal>
  );
}
