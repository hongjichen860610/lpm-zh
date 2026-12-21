import { useCoreText } from "../../i18n";
import { useEffect, useState } from "react";
import { toast } from "../../notifications/toast";
import {
  GetSuggestedPorts,
  ListPortForwards,
} from "../../../bridge/commands";
import { EventsOn } from "../../../bridge/runtime";
import type { main } from "../../../bridge/models";
import { openPortInLpm } from "../../portLinks";
import { PortForwardIcon } from "../icons";
import { PortsPopover } from "./PortsPopover";

interface PortsButtonProps {
  projectName: string;
}

export function PortsButton({ projectName }: PortsButtonProps) {
  const tr = useCoreText();
  const [showPopover, setShowPopover] = useState(false);
  const [forwards, setForwards] = useState<main.PortForward[]>([]);
  const [suggestions, setSuggestions] = useState<number[]>([]);

  useEffect(() => {
    let cancelled = false;
    const refresh = async () => {
      try {
        const [list, pending] = await Promise.all([
          ListPortForwards(projectName),
          GetSuggestedPorts(projectName),
        ]);
        if (cancelled) return;
        setForwards(list);
        setSuggestions(pending);
      } catch {
        // Keep the last known ports; the next change event refreshes them.
      }
    };
    void refresh();
    const off = EventsOn("ports-changed", (changed: string) => {
      if (changed === projectName) void refresh();
    });
    return () => {
      cancelled = true;
      off();
    };
  }, [projectName, tr]);

  useEffect(() => {
    const offForwarded = EventsOn(
      "port-auto-forwarded",
      (data: { project: string; remotePort: number; localPort: number }) => {
        if (data.project !== projectName) return;
        toast.success(tr("services:autoPort", { remotePort: data.remotePort, localPort: data.localPort }), {
          action: { label: tr("services:open"), onClick: () => openPortInLpm(projectName, data.localPort) },
        });
      },
    );
    const offFailed = EventsOn(
      "port-forward-failed",
      (data: { project: string; remotePort: number; error: string }) => {
        if (data.project !== projectName) return;
        toast.error(tr("services:autoFail", { remotePort: data.remotePort, error: data.error }));
      },
    );
    return () => {
      offForwarded();
      offFailed();
    };
  }, [projectName, tr]);

  const forwardCount = forwards.length;
  const suggestionCount = suggestions.length;
  const active = showPopover || forwardCount > 0;

  return (
    <div className="relative" style={{ "--app-draggable": "no-drag" } as React.CSSProperties}>
      <button
        onClick={() => setShowPopover((v) => !v)}
        aria-label={tr("services:forwardedPorts")}
        className={`flex h-8 items-center gap-1.5 rounded-lg border px-2 text-xs font-medium transition-colors ${
          active
            ? "border-transparent bg-[var(--bg-active)] text-[var(--text-primary)]"
            : "border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
        }`}
      >
        <PortForwardIcon />
        {tr("services:ports")}
        {forwardCount > 0 && (
          <span className="ml-0.5 rounded-full bg-[var(--accent-green)]/20 px-1.5 py-0 text-[10px] text-[var(--accent-green)]">
            {forwardCount}
          </span>
        )}
        {suggestionCount > 0 && forwardCount === 0 && (
          <span className="ml-0.5 rounded-full bg-[var(--accent-blue)]/20 px-1.5 py-0 text-[10px] text-[var(--accent-blue)]">
            {suggestionCount} {tr("services:new")}
          </span>
        )}
      </button>
      {showPopover && (
        <PortsPopover
          projectName={projectName}
          forwards={forwards}
          suggestions={suggestions}
          onClose={() => setShowPopover(false)}
        />
      )}
    </div>
  );
}
