import { useCoreText } from "../i18n";
import { CircleAlert } from "lucide-react";
import { joinWords } from "../jobsScheduleRules";

/** Said above the accounts when several of them ended up on one login, which
 *  happens when the browser was still on another account during sign-in. */
export function ClaudeSameLoginNotice({ names }: { names: string[] }) {
  const tr = useCoreText();
  return (
    <div
      role="status"
      className="flex items-start gap-2.5 bg-[color-mix(in_srgb,var(--accent-amber)_10%,transparent)] px-4 py-3"
    >
      <CircleAlert size={15} className="mt-0.5 shrink-0 text-[var(--accent-amber-text)]" />
      <div className="min-w-0">
        <p className="text-[13px] font-medium text-[var(--text-primary)]">
          {tr("workspace:sharedLogin", { names: joinWords(names) })}
        </p>
        <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--text-secondary)]">
          {tr("workspace:sharedLimits")}
        </p>
      </div>
    </div>
  );
}
