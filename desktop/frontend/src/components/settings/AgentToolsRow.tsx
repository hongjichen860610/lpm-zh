import { useCoreText } from "../../i18n";
import { rowProps } from "../../settings-registry";
import { AgentToolsManualSetup } from "../AgentToolsManualSetup";
import { SettingsRow } from "../SettingsRow";
import { SkillInstallControl } from "../SkillInstallControl";

export function AgentToolsRow() {
  const tr = useCoreText();
  return (
    <SettingsRow
      {...rowProps("general.agentTools")}
      details={
        <>
          <p>{tr("advanced:skillsTeachAiCodingAgentsHowLpm")}</p>
          <p>{tr("advanced:agentsLearnToCreateAndEditProject")}</p>
          <p>{tr("advanced:theLpmCommandLineToolIsAlso")}</p>
          <AgentToolsManualSetup />
        </>
      }
    >
      <SkillInstallControl />
    </SettingsRow>
  );
}
