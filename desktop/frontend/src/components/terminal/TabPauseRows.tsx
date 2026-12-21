import { useCoreText } from "../../i18n";
import type { AgentPause } from "../../agentPause";
import { TAB_CARD_KEY as KEY } from "./TabCardRow";

/** The rows of a paused tab's hover card: each background shell the turn waits
 *  on, in the agent's words, then what happens when one ends. */
export function TabPauseRows({ pause }: { pause: AgentPause }) {
  const tr = useCoreText();
  return (
    <>
      {pause.shells.map((shell, i) => (
        <span key={i} className="contents">
          <span className={KEY}>{i === 0 ? tr("terminal:waitsOn") : ""}</span>
          <span className="min-w-0 font-medium line-clamp-2">{shell}</span>
        </span>
      ))}
      <span />
      <span className={KEY}>{pause.shells.length === 1 ? tr("terminal:waitOne") : tr("terminal:waitAny")}</span>
    </>
  );
}
