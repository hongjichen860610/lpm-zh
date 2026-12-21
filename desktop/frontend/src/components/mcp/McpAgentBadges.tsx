import { useCoreText } from "../../i18n";
import { Globe } from "lucide-react";
import { AGENT_LABEL, type McpAgentState } from "../../mcpServers";

// The agents a server works in. One switched off is struck through; one whose
// switch covers every project carries a globe.
export function McpAgentBadges({ agents }: { agents: McpAgentState[] }) {
  const tr = useCoreText();
  return (
    <>
      {agents.map((a) => {
        const where = a.everywhere ? tr("workspace:inEveryProject") : tr("workspace:inThisProject");
        return (
          <span
            key={a.agent}
            title={tr(a.on ? "workspace:agentEnabled" : "workspace:agentDisabled", { agent: AGENT_LABEL[a.agent], where })}
            className={`inline-flex items-center gap-1 rounded bg-[var(--bg-secondary)] px-1.5 py-px text-[10.5px] ${
              a.on ? "text-[var(--text-secondary)]" : "text-[var(--text-muted)] line-through"
            }`}
          >
            {a.everywhere && <Globe size={9} aria-hidden />}
            {AGENT_LABEL[a.agent]}
            <span className="sr-only">{a.on ? tr("workspace:on") : tr("workspace:off")}</span>
          </span>
        );
      })}
    </>
  );
}
