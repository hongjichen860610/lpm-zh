import { useCoreText } from "../../i18n";
import { SKILL_BUTTON } from "./skillButtons";
import { useSkillUpdatesView } from "./skillUpdatesContext";
import { SkillUpdateBadge } from "./SkillUpdateBadge";

const LABEL = "text-[11.5px] font-medium text-[var(--text-muted)]";

// Where a global skill not made in lpm came from, and its Update when the source
// has a newer version.
export function CommandOtherSource({ name }: { name: string }) {
  const tr = useCoreText();
  const { sourceOf, isUpdating, update } = useSkillUpdatesView();
  const source = sourceOf(name);
  if (!source) return null;
  const busy = isUpdating(name);
  return (
    <div className="flex flex-col gap-1.5">
      <span className={LABEL}>{tr("workspace:source")}</span>
      <div className="flex min-w-0 flex-wrap items-center gap-2 text-[12.5px]">
        <span className="text-[var(--text-secondary)]">{source.kind === "skills" ? "skills.sh" : tr("workspace:gitClone")}</span>
        <span className="min-w-0 truncate font-mono text-[12px] text-[var(--text-primary)]">{source.label}</span>
        {source.updateAvailable && (
          <>
            <SkillUpdateBadge />
            <button
              type="button"
              disabled={busy}
              onClick={() => update([name])}
              className={`${SKILL_BUTTON} disabled:opacity-60`}
            >
              {busy ? tr("workspace:updating") : tr("workspace:update")}
            </button>
          </>
        )}
      </div>
      {source.problem && <p className="text-[11.5px] text-[var(--text-muted)]">{source.problem}</p>}
    </div>
  );
}
