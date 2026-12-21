import { useCoreText } from "../i18n";
import { useCallback } from "react";
import {
  ReadProjectInstructions,
  SaveProjectInstructions,
} from "../../bridge/commands";
import { InstructionsEditor } from "./InstructionsEditor";
import { DEFAULT_COMMIT_INSTRUCTIONS } from "../aiInstructions";

export function ProjectCommitInstructionsEditor({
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
    () => ReadProjectInstructions(projectName, "commit"),
    [projectName],
  );
  const save = useCallback(
    (content: string) => SaveProjectInstructions(projectName, "commit", content),
    [projectName],
  );

  return (
    <InstructionsEditor
      title={tr("git:commitInstructions")}
      description={tr("git:customCommit")}
      defaultText={DEFAULT_COMMIT_INSTRUCTIONS}
      resetClears
      load={load}
      save={save}
      onBack={onBack}
      backTitle={backTitle}
    />
  );
}
