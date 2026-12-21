import { useCoreText } from "../i18n";
import { useCallback } from "react";
import {
  ReadProjectInstructions,
  SaveProjectInstructions,
} from "../../bridge/commands";
import { InstructionsEditor } from "./InstructionsEditor";
import { DEFAULT_BRANCH_NAME_INSTRUCTIONS } from "../aiInstructions";

export function ProjectBranchNameInstructionsEditor({
  projectName,
  onBack,
  backTitle: providedBacktitle,
}: {
  projectName: string;
  onBack: () => void;
  backTitle?: string;
}) {
  const tr = useCoreText();
  const backTitle = providedBacktitle ?? tr("git:aiInstructions");
  const load = useCallback(
    () => ReadProjectInstructions(projectName, "branch-name"),
    [projectName],
  );
  const save = useCallback(
    (content: string) =>
      SaveProjectInstructions(projectName, "branch-name", content),
    [projectName],
  );

  return (
    <InstructionsEditor
      title={tr("git:branchInstructions")}
      description={tr("git:customBranch")}
      defaultText={DEFAULT_BRANCH_NAME_INSTRUCTIONS}
      resetClears
      load={load}
      save={save}
      onBack={onBack}
      backTitle={backTitle}
    />
  );
}
