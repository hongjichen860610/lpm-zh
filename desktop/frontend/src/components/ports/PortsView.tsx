import { useCoreText } from "../../i18n";
import { useMemo, useState } from "react";
import { LoaderCircle, RefreshCw, Search } from "lucide-react";
import { usePeerState } from "../../peer/usePeerState";
import { useAppStore } from "../../store/app";
import { useListeningPorts } from "../../store/listeningPorts";
import { GLOBAL_COLUMN, GLOBAL_SCROLL, GlobalPageHeader } from "../GlobalPageHeader";
import { CAPS_LABEL } from "../settings/sectionStyles";
import { CARD_CLASS } from "../ui/fields";
import { Switch } from "../ui/Switch";
import { copyPortUrl, killPortHolder, openPort, stopPortService } from "./portsActions";
import { matchesFilter, portKey, type ListeningPort } from "./portsModel";
import { PortsKillDialog } from "./PortsKillDialog";
import { PortsRow } from "./PortsRow";
import { FOCUS, PORTS_ACTIONS, PORTS_GRID } from "./portsStyles";
import { usePortsPolling } from "./usePortsPolling";

const POLL_MS = 5_000;

export function PortsView() {
  const tr = useCoreText();
  const overview = useListeningPorts((s) => s.overview);
  const loading = useListeningPorts((s) => s.loading);
  const error = useListeningPorts((s) => s.error);
  const computers = useListeningPorts((s) => s.computers);
  const load = useListeningPorts((s) => s.load);
  const setComputers = useListeningPorts((s) => s.setComputers);
  const selectProject = useAppStore((s) => s.selectProject);
  const { state: peerState } = usePeerState();
  const [query, setQuery] = useState("");
  const [killing, setKilling] = useState<ListeningPort | null>(null);
  usePortsPolling(POLL_MS);

  const ports = overview?.ports ?? [];
  const shown = useMemo(() => ports.filter((p) => matchesFilter(p, query)), [ports, query]);
  const failed = (overview?.machines ?? []).filter((m) => m.error);
  const machineCount = new Set(ports.map((p) => p.machine)).size;
  const subtitle = overview
    ? tr(computers && machineCount > 1 ? "services:portsMany" : "services:portsLocal", {
        count: ports.length, machines: machineCount,
      })
    : tr("services:readingThePorts");
  const now = Date.now();

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <GlobalPageHeader
        title={tr("services:ports")}
        description={subtitle}
        actions={
          <>
            <label className="flex h-8 w-52 items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--bg-secondary)] px-2 text-[12px] focus-within:border-[var(--text-muted)]">
              <Search size={13} className="shrink-0 text-[var(--text-muted)]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={tr("services:filterByPortOrName")}
                aria-label={tr("services:filterPorts")}
                className="min-w-0 flex-1 bg-transparent text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
              />
            </label>
            {(peerState.peers.length > 0 || computers) && (
              <button
                role="switch"
                aria-checked={computers}
                onClick={() => setComputers(!computers)}
                className={`flex h-8 items-center gap-2 rounded-md px-2 text-[12px] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] ${FOCUS}`}
              >
                <Switch checked={computers} />
                {tr("services:pairedComputers")}
              </button>
            )}
            <button
              onClick={() => void load()}
              disabled={loading}
              aria-label={tr("services:refreshPorts")}
              title={tr("services:refreshUpdatesEvery5Seconds")}
              className={`flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border)] text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] disabled:opacity-50 ${FOCUS}`}
            >
              {loading ? <LoaderCircle size={14} className="animate-spin" /> : <RefreshCw size={14} />}
            </button>
          </>
        }
      />

      <div className={GLOBAL_COLUMN}>
        {error && (
          <div className="mt-3 rounded-xl border border-[var(--accent-red)]/30 bg-[var(--accent-red)]/8 px-4 py-3 text-sm text-[var(--accent-red-text)]">
            {tr("services:couldNotReadThePorts")} {error}
          </div>
        )}
        {failed.map((m) => (
          <p key={m.id} className="mt-2 text-xs text-[var(--accent-amber-text)]">
            {m.name}: {m.error}
          </p>
        ))}
      </div>

      <div className={`mt-5 pb-1 ${GLOBAL_SCROLL}`}>
        <div className={GLOBAL_COLUMN}>
          <div className={`@container/ports overflow-hidden ${CARD_CLASS}`}>
            <div
              className={`${PORTS_GRID} sticky top-0 z-[1] border-b border-[var(--border)] bg-[var(--bg-secondary)] px-4 py-2 ${CAPS_LABEL}`}
            >
              <span>{tr("services:port")}</span>
              <span>{tr("services:process")}</span>
              <span className="contents @max-[44rem]/ports:hidden">
                <span>{tr("services:owner")}</span>
                <span>{tr("services:computer")}</span>
                <span>{tr("services:up")}</span>
              </span>
              <span className={`text-right ${PORTS_ACTIONS}`}>{tr("services:actions")}</span>
            </div>
            {shown.map((p) => (
              <PortsRow
                key={portKey(p)}
                port={p}
                nowMs={now}
                onOpen={() => void openPort(p)}
                onCopy={() => void copyPortUrl(p)}
                onStop={() => void stopPortService(p)}
                onKill={() => setKilling(p)}
                onSelectProject={() => selectProject(p.project)}
              />
            ))}
            {!overview && (
              <p className="px-4 py-8 text-center text-[12px] text-[var(--text-muted)]">{tr("services:readingThePorts")}</p>
            )}
            {overview && shown.length === 0 && (
              <p className="px-4 py-8 text-center text-[12px] text-[var(--text-muted)]">
                {ports.length === 0 ? tr("services:nothingIsListeningOnATCPPort") : tr("services:noMatch", { query })}
              </p>
            )}
          </div>
          <p className="mt-3 px-1 text-[12px] text-[var(--text-muted)]">
            {tr("services:portsHeldByYourProjectsShowThe")}
          </p>
        </div>
      </div>

      <PortsKillDialog
        port={killing}
        onCancel={() => setKilling(null)}
        onConfirm={(p) => {
          setKilling(null);
          void killPortHolder(p);
        }}
      />
    </div>
  );
}
