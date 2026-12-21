import { useCoreText } from "../../i18n";
import { Plate, agentMark } from "./OptionCard";
import { OptionSelect } from "./OptionSelect";

interface ToolkitRunModeProps {
  // The CLI that reads the folder the skill sits in, for the mark on the
  // agent's option.
  cli: string;
  // The folder is the one three CLIs read, so only Codex honours the opt-out.
  shared: boolean;
  manual: boolean;
  manualAllowed: boolean;
  onManual: (manual: boolean) => void;
  invocation: string;
}

// Whether the agent may reach for the skill on its own, or only the user may
// ask for it by name. Shared by the create form and the detail view, so the
// wording of a promise lpm makes about a skill is written once.
export function ToolkitRunMode({
  cli,
  shared,
  manual,
  manualAllowed,
  onManual,
  invocation,
}: ToolkitRunModeProps) {
  const tr = useCoreText();
  // The shared folder is read by three CLIs and only Codex is holding back, so
  // saying "agents never trigger it" there would be a promise lpm cannot keep.
  const manualNote = !manualAllowed
    ? tr("connected:skillsHereAlwaysStayOpenToThe")
    : shared
      ? tr("connected:runsWhenYouTypeCommandOnlyCodex", { command: invocation })
      : tr("connected:runsWhenYouTypeCommandAgentsNever", { command: invocation });

  return (
    <OptionSelect
      label={tr("connected:whoRunsIt")}
      tone="mode"
      value={manual ? "manual" : "auto"}
      onChange={(id) => onManual(id === "manual")}
      // The marks carry the answer twice over: the agent that reads the chosen
      // folder, against the prompt the user types at.
      options={[
        {
          id: "auto",
          mark: <Plate kind={agentMark(cli, shared)} quiet />,
          title: tr("connected:yourAgentWhenItFits"),
          note: tr("connected:pickedUpOnItsOwnWheneverThe"),
        },
        {
          id: "manual",
          mark: <Plate kind="prompt" quiet />,
          title: tr("connected:onlyYou"),
          note: manualNote,
          disabled: !manualAllowed,
        },
      ]}
    />
  );
}
