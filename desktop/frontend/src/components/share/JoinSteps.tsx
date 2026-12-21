import { useCoreText } from "../../i18n";
import { JoinStep } from "./JoinStep";

// Where a join stands: reaching the sharing computer, waiting to be let in,
// then the tab itself.
export function JoinSteps({ reached, host, label }: { reached: boolean; host: string; label: string }) {
  const tr = useCoreText();
  const machine = host || tr("connected:theirComputer");
  return (
    <div className="flex flex-col">
      <JoinStep state={reached ? "done" : "now"}>{reached ? tr("connected:reachedMachine", { machine }) : tr("connected:reachingMachine", { machine })}</JoinStep>
      <JoinStep state={reached ? "now" : "next"}>{tr("connected:waitingForHostToLetYouIn", { host: host || tr("connected:hostFallback") })}</JoinStep>
      <JoinStep state="next" last>
        {tr("connected:watchTabLive", { tab: label || tr("connected:theTab") })}
      </JoinStep>
    </div>
  );
}
