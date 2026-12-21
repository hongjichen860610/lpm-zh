import { useCoreText } from "../i18n";
import { useState, type ComponentType } from "react";
import { Sparkles } from "lucide-react";
import { ProjectCommitInstructionsEditor } from "./ProjectCommitInstructionsEditor";
import { ProjectPRInstructionsEditor } from "./ProjectPRInstructionsEditor";
import { ProjectBranchNameInstructionsEditor } from "./ProjectBranchNameInstructionsEditor";
import { ProjectSubpage, SUBPAGE_COLUMN } from "./project-detail/ProjectSubpage";
import { BTN_SECONDARY } from "./ui/buttons";
import { CARD_CLASS } from "./ui/fields";
import { StatusChip } from "./ui/StatusChip";
import { Tooltip } from "./ui/Tooltip";
import type { PageBack } from "./ui/PageHeader";
import { useProjectInstructionStates } from "./useProjectInstructionStates";
import { useGlobalInstructionDefaults } from "./useGlobalInstructionDefaults";
import { InstructionPreview } from "./InstructionPreview";
import { isPeerName } from "../peer/markers";
import { useAppStore } from "../store/app";

interface Section {
  id: string;
  label: string;
  description: string;
  keys: string[];
  Editor: ComponentType<{ projectName: string; onBack: () => void }>;
}

const SECTIONS: Section[] = [
  {
    id: "commit",
    label: "git:commitInstructions",
    description: "git:projectMessage",
    keys: ["commit"],
    Editor: ProjectCommitInstructionsEditor,
  },
  {
    id: "pr",
    label: "git:prInstructions",
    description: "git:projectRequest",
    keys: ["pr-title", "pr-description"],
    Editor: ProjectPRInstructionsEditor,
  },
  {
    id: "branch",
    label: "git:branchInstructions",
    description: "git:projectBranch",
    keys: ["branch-name"],
    Editor: ProjectBranchNameInstructionsEditor,
  },
];

export function ProjectAIInstructions({ projectName, back }: { projectName: string; back: PageBack }) {
  const tr = useCoreText();
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = SECTIONS.find((s) => s.id === activeId);
  const states = useProjectInstructionStates(projectName, SECTIONS, !active);
  // A paired machine's project falls back to that machine's global default,
  // which this Mac can't show or open.
  const local = !isPeerName(projectName);
  const globals = useGlobalInstructionDefaults(SECTIONS, local);
  const openGlobalDefaults = () => useAppStore.getState().openSettingsTab("git");

  if (active) {
    const { Editor } = active;
    return (
      <div className={`${SUBPAGE_COLUMN} flex min-h-0 flex-1 flex-col overflow-hidden pt-6`}>
        <Editor projectName={projectName} onBack={() => setActiveId(null)} />
      </div>
    );
  }

  return (
    <ProjectSubpage
      back={back}
      title={tr("git:instructions")}
      icon={Sparkles}
      description={tr("git:projectIntro")}
      actions={
        local && (
          <button type="button" onClick={openGlobalDefaults} className={BTN_SECONDARY}>
            {tr("git:globalEdit")}
          </button>
        )
      }
    >
      <div className={`divide-y divide-[var(--border)] ${CARD_CLASS}`}>
        {SECTIONS.map((s) => {
          const state = states[s.id];
          const preview = state?.custom ? state.text : globals[s.id];
          return (
            <div key={s.id} className="flex items-start justify-between gap-6 px-5 py-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-[13px] font-medium text-[var(--text-primary)]">{tr(s.label)}</p>
                  {state && (
                    <StatusChip tone={state.custom ? "success" : "neutral"}>
                      {state.custom ? tr("git:custom") : tr("git:globalDefault")}
                    </StatusChip>
                  )}
                </div>
                <p className="mt-0.5 text-[12px] text-[var(--text-muted)]">{tr(s.description)}</p>
                {preview && <InstructionPreview text={preview} />}
              </div>
              {state && !state.custom ? (
                <Tooltip content={tr("git:inheritedDefault")} side="left">
                  <button onClick={() => setActiveId(s.id)} className={`${BTN_SECONDARY} shrink-0`}>
                    {tr("git:customize")}
                  </button>
                </Tooltip>
              ) : (
                <button onClick={() => setActiveId(s.id)} className={`${BTN_SECONDARY} shrink-0`}>
                  {tr("git:edit")}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </ProjectSubpage>
  );
}
