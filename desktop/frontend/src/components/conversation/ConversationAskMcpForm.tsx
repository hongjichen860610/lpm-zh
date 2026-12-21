import { useCoreText } from "../../i18n";
import { useState } from "react";
import type { McpForm, McpFormAction } from "../../agentDialogMcpForm";
import { isImeComposing } from "../../imeComposing";
import { BUTTON, MAIN, MORE, OTHER, PICKED, QUIET } from "./askFormStyle";
import { PINNED } from "./askPinned";
import { ConversationAskMcpChoices } from "./ConversationAskMcpChoices";

const ROW = "flex flex-col gap-2 rounded-[10px] px-3 py-2";
const ON =
  "bg-[color-mix(in_srgb,var(--text-primary)_6%,transparent)] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--accent-amber)_55%,transparent)]";
const OFF =
  "bg-[color-mix(in_srgb,var(--text-primary)_2.5%,transparent)] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--text-primary)_12%,transparent)] hover:bg-[color-mix(in_srgb,var(--text-primary)_8%,transparent)]";
const INPUT =
  "h-8 w-full min-w-0 rounded-[8px] bg-[color-mix(in_srgb,var(--text-primary)_5%,transparent)] px-2.5 text-[13px] text-[var(--text-primary)] outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--accent-amber)_45%,transparent)] placeholder:text-[var(--text-muted)]";
// An MCP server's form, filled in here as in the terminal: a field is picked to
// work on, and then takes its words, its pick from a list or its yes or no.
// Words typed go to the terminal when ↵ sets them, or before whatever is done
// next; Accept sends the form, Decline turns it down.
export function ConversationAskMcpForm({ form, onAct }: { form: McpForm; onAct: (action: McpFormAction) => void }) {
  const tr = useCoreText();
  const [draft, setDraft] = useState<{ label: string; text: string } | null>(null);
  const current = form.fields.find((field) => field.current);
  const typed = draft && current?.kind === "text" && draft.label === current.label ? draft.text : null;
  const act = (action: McpFormAction) => {
    if (typed !== null && typed !== current?.value && action.kind !== "text") onAct({ kind: "text", text: typed });
    setDraft(null);
    onAct(action);
  };
  const set = () => typed !== null && typed !== current?.value && act({ kind: "text", text: typed });
  return (
    <>
      <p className="text-[15px] font-semibold leading-snug text-[var(--text-primary)]">{form.message}</p>
      <p className="-mt-1.5 text-xs text-[var(--text-muted)]">{tr("terminal:fromThe")} {form.server} {tr("terminal:mcpServer")}</p>
      {form.url && (
        <div className="flex flex-col gap-1">
          <p className="select-text whitespace-pre-wrap break-all rounded-[8px] bg-[color-mix(in_srgb,var(--text-primary)_5%,transparent)] px-2.5 py-1.5 font-mono text-xs text-[var(--text-primary)]">
            {form.url.join("\n")}
          </p>
          <p className="text-xs text-[var(--text-muted)]">{tr("terminal:acceptOpensItInYourBrowser")}</p>
        </div>
      )}
      <div className="flex flex-col gap-1.5 empty:hidden">
        {form.above > 0 && (
          <button type="button" className={MORE} onClick={() => act({ kind: "field", to: -1 })}>
            {form.above} {tr("terminal:moreAbove")}
          </button>
        )}
        {form.fields.map((field, i) => (
          <div key={field.label} className={`${ROW} ${field.current ? ON : OFF}`}>
            <button
              type="button"
              aria-current={field.current || undefined}
              onClick={() => !field.current && act({ kind: "field", to: i })}
              className="flex w-full items-baseline gap-2 text-left"
            >
              <span className="shrink-0 text-[13px] font-medium text-[var(--text-primary)]">
                {field.label}
                {field.required && <span className="text-[var(--accent-amber-text)]"> *</span>}
              </span>
              <span className="min-w-0 flex-1 truncate text-[13px] text-[var(--text-secondary)]">
                {field.value || <span className="text-[var(--text-muted)]">{tr("terminal:notSet")}</span>}
              </span>
            </button>
            {field.description && (
              <p className="-mt-1 text-xs text-[var(--text-muted)]">{field.description}</p>
            )}
            {field.current && field.kind === "text" && (
              <div className="flex items-center gap-1.5">
                <input
                  autoFocus
                  aria-label={field.label}
                  maxLength={1000}
                  value={typed ?? field.value}
                  placeholder={tr("terminal:typeSomething")}
                  onChange={(e) => setDraft({ label: field.label, text: e.target.value.replace(/[\r\n]+/g, " ") })}
                  onKeyDown={(e) => {
                    if (isImeComposing(e) || e.key !== "Enter") return;
                    e.preventDefault();
                    set();
                  }}
                  className={INPUT}
                />
                <button type="button" className={OTHER} onClick={set}>
                  {tr("terminal:set")}
                </button>
              </div>
            )}
            {field.current && field.kind === "list" && !field.choices && (
              <div className="flex flex-wrap gap-1.5">
                <button type="button" className={OTHER} onClick={() => act({ kind: "open" })}>
                  {tr("terminal:choose")}
                </button>
                {field.value && (
                  <button type="button" className={QUIET} onClick={() => act({ kind: "unset" })}>
                    {tr("terminal:clear")}
                  </button>
                )}
              </div>
            )}
            {field.current && field.choices && <ConversationAskMcpChoices field={field} onAct={act} />}
            {field.current && field.kind === "toggle" && (
              <div className="flex flex-wrap gap-1.5" role="group" aria-label={field.label}>
                {(["Yes", "No"] as const).map((answer) => (
                  <button
                    key={answer}
                    type="button"
                    aria-pressed={field.value === answer}
                    onClick={() => act({ kind: "toggle", to: answer })}
                    className={`${BUTTON} ${field.value === answer ? PICKED : OTHER}`}
                  >
                    {answer}
                  </button>
                ))}
                {field.value && (
                  <button type="button" className={QUIET} onClick={() => act({ kind: "unset" })}>
                    {tr("terminal:clear")}
                  </button>
                )}
              </div>
            )}
            {field.error && <p className="text-xs text-[var(--accent-red-text)]">{field.error}</p>}
          </div>
        ))}
        {form.below > 0 && (
          <button type="button" className={MORE} onClick={() => act({ kind: "field", to: form.fields.length })}>
            {form.below} {tr("terminal:moreBelow")}
          </button>
        )}
      </div>
      <div className={`flex flex-wrap gap-1.5 ${PINNED}`}>
        <button type="button" className={MAIN} onClick={() => act({ kind: "accept" })}>
          {tr("terminal:accept")}
        </button>
        <button type="button" className={OTHER} onClick={() => act({ kind: "decline" })}>
          {tr("terminal:decline")}
        </button>
      </div>
    </>
  );
}
