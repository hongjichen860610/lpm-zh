import { effortText, useCoreText } from "../../i18n";
import { ChevronDown } from "lucide-react";
import { levelName, modelName, newTabModelLabel, type NewTabPick } from "../../newTabPick";
import { AI_CLI_OPTIONS } from "../../types";
import { LauncherModelChoices } from "../terminal/LauncherModelChoices";
import { LaunchpadFooterMenu } from "./LaunchpadFooterMenu";

const PANEL_WIDTH = 300;

// The model and level the launchpad's agent opens with, beside Start; the
// pills are the + popup's.
export function LaunchpadModelMenu({
  pick,
  onChange,
  projectName,
}: {
  pick: NewTabPick;
  onChange: (pick: NewTabPick) => void;
  projectName: string;
}) {
  const tr = useCoreText();
  if (!newTabModelLabel(pick)) return null;
  const model = pick.model ? modelName(pick.agent, pick.model) : tr("agents:defaultModel");
  const level = effortText(pick.effort, levelName(pick.agent, pick.model, pick.effort));
  const summary = pick.effort ? `${model} · ${level}` : model;
  const agentLabel = AI_CLI_OPTIONS.find((o) => o.value === pick.agent)?.label ?? pick.agent;

  return (
    <LaunchpadFooterMenu
      width={PANEL_WIDTH}
      label={tr("agents:modelPicker", { agent: agentLabel })}
      triggerLabel={`${tr("agents:modelPicker", { agent: agentLabel })}: ${summary}`}
      triggerClassName="min-w-0 shrink"
      panelClassName="px-3 pb-3 pt-2.5"
      trigger={
        <>
          <span className="min-w-0 truncate text-[var(--text-primary)]">{model}</span>
          {pick.effort && (
            <span className="shrink-0 text-[var(--text-muted)]">{level}</span>
          )}
          <ChevronDown size={12} strokeWidth={2} className="shrink-0 text-[var(--text-muted)]" />
        </>
      }
    >
      <LauncherModelChoices pick={pick} onChange={onChange} projectName={projectName} />
    </LaunchpadFooterMenu>
  );
}
