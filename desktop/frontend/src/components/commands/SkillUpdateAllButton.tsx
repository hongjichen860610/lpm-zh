import { useCoreText } from "../../i18n";
import { RefreshCw } from "lucide-react";
import { SKILL_BUTTON } from "./skillButtons";
import { useSkillUpdatesView } from "./skillUpdatesContext";

// In the Skills tab's title row while any global skill's source has a newer version.
export function SkillUpdateAllButton() {
  const tr = useCoreText();
  const { behind, isUpdating, update } = useSkillUpdatesView();
  if (behind.length === 0) return null;
  const waiting = behind.filter((name) => !isUpdating(name));
  return (
    <button
      type="button"
      disabled={waiting.length === 0}
      onClick={() => update(waiting)}
      title={tr("workspace:skillUpdate", { count: behind.length })}
      className={`${SKILL_BUTTON} inline-flex items-center gap-1.5 disabled:opacity-60`}
    >
      <RefreshCw size={12} className={waiting.length === 0 ? "animate-spin" : ""} />
      {waiting.length === 0 ? tr("workspace:updating") : tr("workspace:updateAll")}
    </button>
  );
}
