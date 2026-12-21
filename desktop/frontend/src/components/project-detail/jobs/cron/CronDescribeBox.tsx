import { useCoreText } from "../../../../i18n";
import { useEffect, useState } from "react";
import { SparkleIcon } from "../../../icons";
import { AIPickerButton } from "../../../ui/AIPickerButton";
import { TransformText } from "../../../../../bridge/commands";
import { useAIPicker } from "../../../../hooks/useAIPicker";
import { isCanceledError, useAIGeneration } from "../../../../hooks/useAIGeneration";
import { CRON_INSTRUCTION, readCronReply } from "../../../../cronAI";
import { normalizeCron } from "../../../../cronExpr";
import { aiEffectiveFast } from "../../../../types";
import { enterHint } from "../../../../shortcutHints";

export interface CronAIContext {
  project?: string;
  // Empty runs the agent wherever the app runs; a line of cron needs no project.
  cwd: string;
}

// The schedule said in words, written into the cron line by the picked agent
// and model, with the line it replaced kept for an undo.
export function CronDescribeBox({
  value,
  onChange,
  ai,
}: {
  value: string;
  onChange: (cron: string) => void;
  ai: CronAIContext;
}) {
  const tr = useCoreText();
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState<{ cron: string; prev: string } | null>(null);
  const gen = useAIGeneration(ai.project ?? ai.cwd);
  const picker = useAIPicker(true, ai.project ?? ai.cwd);
  const checked = Object.keys(picker.aiCLIs).length > 0;
  const { cancel } = gen;

  useEffect(() => cancel, [cancel]);

  const canConvert = !!text.trim() && !gen.generating && picker.anyAvailable;

  const convert = async () => {
    if (!canConvert) return;
    setError("");
    setDone(null);
    const prev = value;
    try {
      const out = await gen.run((genId) =>
        TransformText(
          ai.project ?? null,
          ai.cwd,
          picker.selectedCLI,
          picker.selectedModel,
          picker.selectedEffort,
          aiEffectiveFast(picker.selectedCLI, picker.selectedModel, picker.selectedFast),
          CRON_INSTRUCTION,
          text.trim(),
          genId,
        ),
      );
      const reply = readCronReply(typeof out === "string" ? out : "");
      if ("error" in reply) {
        setError(reply.error);
        return;
      }
      setDone({ cron: reply.cron, prev });
      onChange(reply.cron);
    } catch (err) {
      if (!isCanceledError(err)) setError(tr("workflow:couldnTConvertItError", { error: String(err) }));
    }
  };

  const hint = gen.generating
    ? tr("workflow:askingCli", { cli: picker.cliLabel })
    : checked && !picker.anyAvailable
      ? tr("workflow:noAiCliFoundToConvertWith")
      : tr("workflow:cliTurnsThisIntoACronLine", { cli: picker.cliLabel, keys: enterHint({ meta: true }) });
  const applied = done && normalizeCron(value) === done.cron ? done : null;

  return (
    <div>
      <div className="mb-2 mt-6 flex items-center gap-3 px-1">
        <label
          htmlFor="cron-describe"
          className="whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--text-muted)]"
        >
          {tr("workflow:orDescribeIt")}
        </label>
        <span className="h-px flex-1 bg-[var(--border)]/70" />
      </div>
      <div
        className={`rounded-xl border px-3.5 pb-2.5 pt-3 transition-colors ${
          gen.generating
            ? "border-[var(--accent-cyan)]/60"
            : "border-[var(--border)] focus-within:border-[var(--text-muted)]"
        }`}
      >
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 shrink-0 text-[var(--accent-cyan-text)]">
            <SparkleIcon />
          </span>
          <textarea
            id="cron-describe"
            rows={2}
            value={text}
            disabled={gen.generating}
            onChange={(e) => {
              setText(e.target.value);
              setError("");
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                void convert();
              }
            }}
            placeholder={tr("workflow:everyWeekdayAt930AndAgain")}
            className="min-w-0 flex-1 resize-none border-none bg-transparent text-[13.5px] leading-6 text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] disabled:opacity-60"
          />
        </div>
        <div className="mt-1.5 flex items-center justify-between gap-3">
          <span className="text-[12px] text-[var(--text-muted)]">{hint}</span>
          {picker.anyAvailable && (
            <AIPickerButton
              onGenerate={() => void convert()}
              onCancel={gen.cancel}
              generating={gen.generating}
              disabled={!canConvert}
              title={tr("workflow:convertWithCli", { cli: picker.cliLabel })}
              label={tr("workflow:convertToCron")}
              generatingLabel={tr("workflow:converting")}
              aiCLIs={picker.aiCLIs}
              selectedCLI={picker.selectedCLI}
              selectedModel={picker.selectedModel}
              selectedEffort={picker.selectedEffort}
              selectedFast={picker.selectedFast}
              onSelect={picker.selectAI}
              onSelectEffort={picker.selectEffort}
              onSelectFast={picker.selectFast}
              menuPlacement="up"
            />
          )}
        </div>
      </div>
      {(applied || error) && (
        <p className="mt-2 px-1 text-[12px] leading-snug text-[var(--text-secondary)]">
          {applied ? (
            <>
              {tr("workflow:setTheCronLineTo")}{" "}
              <code className="rounded bg-[var(--bg-secondary)] px-1.5 py-0.5 font-mono text-[var(--text-primary)]">
                {applied.cron}
              </code>
              {tr("workflow:checkTheSentenceAbove")}{" "}
              <button
                type="button"
                onClick={() => {
                  onChange(applied.prev);
                  setDone(null);
                }}
                className="font-medium text-[var(--accent-cyan-text)] hover:underline"
              >
                {tr("workflow:undo")}
              </button>
            </>
          ) : (
            <span className="text-[var(--accent-red-text)]">{error}</span>
          )}
        </p>
      )}
    </div>
  );
}
