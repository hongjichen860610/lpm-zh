import { useCoreText } from "../../i18n";
import { rewindText } from "../../conversation/rewind";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import type { RewindAsk } from "./useRewind";

// Asks before going back to before a prompt, saying what that undoes, and
// whether the files Claude changed since go back too.
export function ConversationRewind({ ask }: { ask: RewindAsk | null }) {
  const tr = useCoreText();
  const changed = ask?.plan.changed ?? 0;
  return (
    <ConfirmDialog
      open={ask !== null}
      title={ask?.resend ? tr("terminal:convRewindAndResendThisPrompt") : tr("terminal:convRewindToBeforeThisPrompt")}
      body={ask ? rewindText(ask.plan) : ""}
      confirmLabel={changed > 0 ? tr("terminal:convCodeAndChat") : tr("terminal:rewind")}
      secondaryLabel={changed > 0 ? tr("terminal:convChatOnly") : undefined}
      onSecondary={() => ask?.answer(false)}
      onConfirm={() => ask?.answer(changed > 0)}
      onCancel={() => ask?.answer(null)}
    />
  );
}
