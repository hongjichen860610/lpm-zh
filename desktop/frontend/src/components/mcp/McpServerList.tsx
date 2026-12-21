import { useCoreText } from "../../i18n";
import { FolderGit2, Globe, Plus, Search } from "lucide-react";
import { matchesQuery, rowsIn, type McpGroup, type McpServerList as List } from "../../mcpServers";
import type { McpRowActions } from "./McpServerMenu";
import { McpServerRow } from "./McpServerRow";

interface McpServerListProps {
  list: List;
  projectLabel: string;
  query: string;
  selectedKey: string | null;
  actions: McpRowActions;
  onQuery: (q: string) => void;
  onNew: (group: McpGroup) => void;
}

const GROUPS: readonly McpGroup[] = ["project", "global"];

// The left column of the MCP servers view: search and New, then this project's
// servers and the global ones.
export function McpServerList({ list, projectLabel, query, selectedKey, actions, onQuery, onNew }: McpServerListProps) {
  const tr = useCoreText();
  const groups = GROUPS.filter((g) => g === "global" || list.hasProject);
  return (
    <div className="flex min-h-0 flex-col border-r border-[var(--border)]">
      <div className="flex shrink-0 items-center gap-2 px-3 pb-2 pt-3">
        <label className="flex min-w-0 flex-1 items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--bg-secondary)] px-2 py-1 text-[var(--text-muted)] focus-within:border-[var(--accent-cyan)]">
          <Search size={12} className="shrink-0" />
          <input
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && onQuery("")}
            placeholder={tr("workspace:searchServers")}
            aria-label={tr("workspace:searchMcpServers")}
            className="min-w-0 flex-1 bg-transparent text-[12.5px] text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
          />
        </label>
        <button
          type="button"
          onClick={() => onNew(list.hasProject ? "project" : "global")}
          className="flex shrink-0 items-center gap-1 rounded-md bg-[var(--accent-cyan)] px-2.5 py-1 text-[11.5px] font-semibold text-[var(--bg-primary)] hover:brightness-110"
        >
          <Plus size={12} strokeWidth={2.5} />
          {tr("workspace:new")}
        </button>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-2 pb-3">
        {list.errors.map((e) => (
          <p
            key={e}
            className="mx-1 rounded-md bg-[var(--accent-amber)]/10 px-2 py-1.5 text-[11px] leading-snug text-[var(--accent-amber-text)]"
          >
            {e}
          </p>
        ))}
        {groups.map((group) => {
          const rows = rowsIn(list, group).filter((r) => matchesQuery(r, query));
          const title = group === "project" ? tr("workspace:thisProjectProject", { project: projectLabel }) : tr("workspace:global");
          return (
            <section key={group} aria-label={title} className="flex flex-col gap-px">
              <div
                title={title}
                className="mb-0.5 flex items-center gap-1.5 px-2 py-1 text-[10.5px] font-medium uppercase tracking-wider text-[var(--text-muted)]"
              >
                {group === "project" ? <FolderGit2 size={12} /> : <Globe size={12} />}
                <span className="min-w-0 flex-1 truncate">{group === "project" ? tr("workspace:thisProject") : tr("workspace:global")}</span>
                <span className="tabular-nums">{rows.length}</span>
                <button
                  type="button"
                  onClick={() => onNew(group)}
                  title={group === "project" ? tr("workspace:newServerInThisProject") : tr("workspace:newServerForEveryProject")}
                  aria-label={tr("workspace:newServerInTitle", { title })}
                  className="grid h-5 w-5 place-items-center rounded text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                >
                  <Plus size={13} />
                </button>
              </div>
              {rows.map((row) => (
                <McpServerRow
                  key={row.key}
                  row={row}
                  selected={row.key === selectedKey}
                  hasProject={list.hasProject}
                  actions={actions}
                />
              ))}
              {rows.length === 0 && (
                <p className="px-2 py-1 text-[11.5px] text-[var(--text-muted)]">
                  {query ? tr("workspace:noneMatch") : tr("workspace:noServersYet")}
                </p>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
