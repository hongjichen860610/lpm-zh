import { useCoreText } from "../../i18n";
import { isMac } from "../../platform";
import { BROWSER_IN_APP, openPortLink, portTabLabel } from "../../portLinks";
import { protocolForPort, protocolUrl } from "../../portProtocols";
import { Tooltip } from "../ui/Tooltip";

interface ServicePortLinksProps {
  projectName: string;
  ports: number[];
  // The service they belong to, which names the Browser tab a link opens.
  service?: string;
  // The pane the links sit in, where that tab opens.
  paneId?: string;
  // The port lpm expects (the config's, or a copy's own), when the service
  // listens elsewhere instead.
  configuredPort?: number;
  className?: string;
}

function linkHint(port: number, tr: ReturnType<typeof useCoreText>): string {
  const protocol = protocolForPort(port);
  return protocol ? tr("services:copyProtocol", { arg0: protocolUrl(protocol, port) }) : BROWSER_IN_APP
    ? tr("services:portShortcut", { key: isMac ? tr("services:macClick") : tr("services:otherClick") })
    : tr("services:openDefault");
}

export function ServicePortLinks({
  projectName,
  ports,
  service,
  paneId,
  configuredPort,
  className = "font-mono text-[10px] font-normal",
}: ServicePortLinksProps) {
  const tr = useCoreText();
  const moved = configuredPort !== undefined;
  return (
    <span className={`flex shrink-0 items-center gap-1 tabular-nums ${className}`}>
      {ports.map((port) => (
        <Tooltip
          key={port}
          content={
            moved ? tr("services:movedPort", { port, expected: configuredPort, hint: linkHint(port, tr) }) : linkHint(port, tr)
          }
          side="bottom"
          wide={moved}
        >
          <span
            onClick={(e) => {
              e.stopPropagation();
              openPortLink(projectName, port, e.altKey, { label: portTabLabel(port, service), paneId });
            }}
            className={`cursor-pointer underline-offset-2 hover:underline ${
              moved
                ? "text-[var(--accent-amber-text)]"
                : "hover:text-[var(--accent-sky-text)]"
            }`}
          >
            :{port}
          </span>
        </Tooltip>
      ))}
    </span>
  );
}
