import { useCoreText } from "../../i18n";
import { useMemo } from "react";
import { AlertCircle, Clock3, Loader2, Pencil, RotateCw, SquareTerminal, X } from "lucide-react";
import { providerMeta } from "../../agentStatus";
import { picturesOf, promptToEdit, type PendingPrompt } from "../../conversation/pending";
import { useConversationScope } from "./conversationScope";
import { ConversationPendingPicture } from "./ConversationPendingPicture";
import { ConversationPromptBubble } from "./ConversationPromptBubble";

const ACTION =
  "flex items-center gap-1 rounded-md px-1.5 py-0.5 font-medium transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]";

// A prompt sent from here that the conversation doesn't hold yet: on its way,
// typed into the turn under way for the agent to take at its next step, or,
// when it never showed up, a failure that can go again. A command that opened a
// panel waits on the reader, in the terminal, and a shell command runs there.
export function ConversationPendingPrompt({
  prompt,
  onDismiss,
  onShowTerminal,
}: {
  prompt: PendingPrompt;
  onDismiss: (id: string) => void;
  onShowTerminal: () => void;
}) {
  const tr = useCoreText();
  const { send, edit, session } = useConversationScope();
  const pictures = useMemo(() => picturesOf(prompt), [prompt]);
  const status = prompt.failed ? (
    <div role="alert" className="flex flex-wrap items-center justify-end gap-x-1 gap-y-0.5 text-[11px] text-[var(--text-muted)]">
      <span className="mr-1 flex items-center gap-1 text-[var(--accent-red-text)]">
        <AlertCircle size={12} aria-hidden="true" />
        {tr("terminal:didnTReachTheAgent")}
      </span>
      <button
        type="button"
        className={`${ACTION} text-[var(--text-secondary)]`}
        onClick={() => {
          if (send(prompt.parts ?? prompt.text)) onDismiss(prompt.id);
        }}
      >
        <RotateCw size={11} aria-hidden="true" />
        {tr("terminal:retry")}
      </button>
      <button
        type="button"
        className={ACTION}
        onClick={() => {
          const { text, images } = promptToEdit(prompt);
          edit(text, images);
          onDismiss(prompt.id);
        }}
      >
        <Pencil size={11} aria-hidden="true" />
        {tr("terminal:edit")}
      </button>
      <button type="button" className={ACTION} onClick={() => onDismiss(prompt.id)}>
        <X size={11} aria-hidden="true" />
        {tr("terminal:dismiss")}
      </button>
    </div>
  ) : prompt.panel ? (
    <span role="status" className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
      <SquareTerminal size={11} aria-hidden="true" />
      {tr("terminal:openInTheTerminal")}
      <button type="button" className={`${ACTION} text-[var(--text-secondary)]`} onClick={onShowTerminal}>
        {tr("terminal:showTerminal")}
      </button>
    </span>
  ) : prompt.shell ? (
    <span role="status" className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
      <Loader2 size={11} aria-hidden="true" className="animate-spin" />
      {tr("terminal:runningInTheTerminal")}
      <button type="button" className={`${ACTION} text-[var(--text-secondary)]`} onClick={onShowTerminal}>
        {tr("terminal:showTerminal")}
      </button>
      <button type="button" className={ACTION} onClick={() => onDismiss(prompt.id)}>
        {tr("terminal:dismiss")}
      </button>
    </span>
  ) : (
    <span role="status" className="flex items-center gap-1 pr-1.5 text-[11px] text-[var(--text-muted)]">
      {prompt.queued ? (
        <>
          <Clock3 size={11} aria-hidden="true" />
          {tr("terminal:sentMore")} {providerMeta(session.provider).short} {tr("terminal:readsItAtItsNextStep")}
        </>
      ) : (
        <>
          <Loader2 size={11} aria-hidden="true" className="animate-spin" />
          {tr("terminal:sending")}
        </>
      )}
    </span>
  );
  return (
    <div className="flex flex-col items-end gap-1 pl-[18%]">
      <ConversationPromptBubble
        id={prompt.id}
        text={prompt.text}
        failed={prompt.failed}
        images={
          pictures.length > 0 && (
            <div className="-mx-1.5 mb-1.5 mt-0.5 flex flex-wrap justify-end gap-1.5">
              {pictures.map((path, i) => (
                <ConversationPendingPicture key={i} path={path} />
              ))}
            </div>
          )
        }
      />
      {status}
    </div>
  );
}
