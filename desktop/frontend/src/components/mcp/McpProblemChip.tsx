import { i18n } from "../../i18n";
import { AlertTriangle } from "lucide-react";
import type { McpProblem, McpProblemKind } from "../../mcpServers";

const SHORT: Record<McpProblemKind, string> = {
  get unreadable() { return i18n.t("workspace:canTEdit"); },
  get approval() { return i18n.t("workspace:notAllowedYet"); },
  get trust() { return i18n.t("workspace:folderNotTrusted"); },
  get differs() { return i18n.t("workspace:setUpDifferently"); },
  get accounts() { return i18n.t("workspace:someAccounts"); },
  get secret() { return i18n.t("workspace:secretInFile"); },
  get shadowed() { return i18n.t("workspace:replacedHere"); },
  get twice() { return i18n.t("workspace:definedTwice"); },
};

// The one thing worth knowing about a server, short; the whole sentence on hover.
export function McpProblemChip({ problem }: { problem: McpProblem }) {
  return (
    <span
      title={problem.text}
      className="inline-flex items-center gap-1 rounded bg-[var(--accent-amber)]/12 px-1.5 py-px text-[10.5px] text-[var(--accent-amber-text)]"
    >
      <AlertTriangle size={9} aria-hidden />
      {SHORT[problem.kind] ?? problem.kind}
      <span className="sr-only">: {problem.text}</span>
    </span>
  );
}
