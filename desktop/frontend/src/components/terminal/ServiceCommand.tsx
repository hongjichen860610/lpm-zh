import { useCoreText } from "../../i18n";
import { useEffect, useState } from "react";
import { Tooltip } from "../ui/Tooltip";

interface ServiceCommandProps {
  cmd: string;
}

// The command a service runs, next to its name on its own pane. A click
// copies it.
export function ServiceCommand({ cmd }: ServiceCommandProps) {
  const tr = useCoreText();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  return (
    <Tooltip content={copied ? tr("services:copied") : tr("services:copyCommand")} side="bottom" align="start" triggerClassName="flex min-w-0">
      <button
        type="button"
        onClick={() => void navigator.clipboard.writeText(cmd).then(() => setCopied(true))}
        className="min-w-0 truncate rounded px-1 font-normal transition-colors hover:bg-[var(--terminal-header-hover)] hover:text-[var(--terminal-tab-active)]"
      >
        {cmd}
      </button>
    </Tooltip>
  );
}
