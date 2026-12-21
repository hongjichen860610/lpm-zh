import { useCoreText } from "../../i18n";
import { SquareSlash } from "lucide-react";
import type { CommandScope } from "../../lpmCommands";
import { CommandImportButton } from "./CommandImportButton";
import { SkillUpdateAllButton } from "./SkillUpdateAllButton";
import { SkillsViewSwitch } from "./SkillsViewSwitch";
import { SkillVideosButton } from "./SkillVideosButton";

interface CommandsHeaderProps {
  hasProject: boolean;
  onImport: (scope: CommandScope) => void;
}

// The Skills tab's title row: what a skill is for, Update all while a source has
// a newer version, its video guides, and Import.
export function CommandsHeader({ hasProject, onImport }: CommandsHeaderProps) {
  const tr = useCoreText();
  return (
    <div className="flex shrink-0 items-center gap-3 border-b border-[var(--border)] px-4 py-2.5">
      <SquareSlash size={15} className="text-[var(--accent-cyan)]" />
      <SkillsViewSwitch />
      <p className="min-w-0 flex-1 truncate text-[11.5px] text-[var(--text-muted)]">
        {tr("workspace:type")} <span className="font-mono text-[var(--accent-cyan)]">/name</span> {tr("workspace:inAnAgentSInputToRun")}
      </p>
      <SkillUpdateAllButton />
      <SkillVideosButton />
      <CommandImportButton hasProject={hasProject} onImport={onImport} />
    </div>
  );
}
