import { useCoreText } from "../../i18n";
import type { McpGroup } from "../../mcpServers";
import { SegmentedControl } from "../ui/SegmentedControl";
import { Switch } from "../ui/Switch";
import type { McpDraft } from "./mcpDraft";

interface McpPlaceFieldProps {
  draft: McpDraft;
  hasProject: boolean;
  projectLabel: string;
  onChange: (patch: Partial<McpDraft>) => void;
}

// Where the server is kept: with this project (shared through its files, or
// just for this person in Claude Code), or for every project.
export function McpPlaceField({ draft, hasProject, projectLabel, onChange }: McpPlaceFieldProps) {
  const tr = useCoreText();
  const options = [
    {
      value: "project" as McpGroup,
      label: tr("workspace:thisProject"),
      disabled: !hasProject,
      tooltip: hasProject ? projectLabel : tr("workspace:openAProjectToAddAServer"),
    },
    { value: "global" as McpGroup, label: tr("workspace:allProjects") },
  ];
  return (
    <div className="flex flex-col gap-1.5">
      <span id="mcp-place-label" className="text-[11.5px] font-medium text-[var(--text-muted)]">
        {tr("workspace:where")}
      </span>
      <div className="flex flex-wrap items-center gap-3">
        <SegmentedControl
          value={draft.group}
          options={options}
          onChange={(group) => onChange({ group })}
          ariaLabel={tr("workspace:whereItSKept")}
        />
        {draft.group === "project" && (
          <button
            type="button"
            role="switch"
            aria-checked={draft.private}
            onClick={() => onChange({ private: !draft.private })}
            className="flex items-center gap-2 rounded-md px-1 py-0.5 text-[12px] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
          >
            <Switch checked={draft.private} />
            {tr("workspace:justForMe")}
          </button>
        )}
      </div>
      {draft.group === "project" && (
        <p className="text-[11.5px] leading-relaxed text-[var(--text-muted)]">
          {draft.private
            ? tr("workspace:keptInYourOwnClaudeCodeSettings")
            : tr("workspace:keptInTheProjectSFilesWhich")}
        </p>
      )}
    </div>
  );
}
