import { i18n, useCoreText } from "../../i18n";
import { Info } from "lucide-react";
import { MACHINE } from "../../machineWords";
import { portProtocol, protocolUrl } from "../../portProtocols";
import { CopyIcon } from "../icons";
import { holderName, LOCAL_MACHINE, uptimeLabel, type ListeningPort } from "./portsModel";
import { PortsKillMenu } from "./PortsKillMenu";
import { PortsProjectCell } from "./PortsProjectCell";
import {
  PORT_ACTION,
  PORT_DANGER,
  PORTS_ACTION_SLOT,
  PORTS_ACTIONS,
  PORTS_GRID,
  PORTS_STACKED,
  PORTS_STACKED_NEXT,
} from "./portsStyles";
import { systemHolder } from "./systemHolders";

interface PortsRowProps {
  port: ListeningPort;
  nowMs: number;
  onOpen: () => void;
  onCopy: () => void;
  onStop: () => void;
  onKill: () => void;
  onSelectProject: () => void;
}

export function PortsRow({ port: p, nowMs, onOpen, onCopy, onStop, onKill, onSelectProject }: PortsRowProps) {
  const tr = useCoreText();
  const canStop = !!p.project && !!p.service;
  const canKill = !p.own && !canStop && p.pid > 0;
  const machine = p.machine === LOCAL_MACHINE ? tr("common:machine", { name: MACHINE.ThisMachineTitle }) : p.machineName;
  const uptime = uptimeLabel(p.startedAt, nowMs);
  const elapsed = /^(\d+)([mhd])$/.exec(uptime);
  const system = systemHolder(p);
  const protocol = portProtocol(p.port, p.process);
  const holder = holderName(p);
  const fix = system?.fix?.(p.port);

  return (
    <div className="border-t border-[var(--border)] first:border-t-0">
      <div className={`${PORTS_GRID} px-4 py-2.5 text-[13px]`}>
        <span className="font-mono text-[13px] font-semibold tabular-nums text-[var(--text-primary)]">{p.port}</span>
        <span className="truncate text-[var(--text-primary)]" title={p.process ? `${p.process} · PID ${p.pid}` : undefined}>
          {holder}
        </span>
        <span className={PORTS_STACKED}>
          <PortsProjectCell port={p} onSelectProject={onSelectProject} />
          <span className={`truncate text-[var(--text-secondary)] @max-[44rem]/ports:max-w-[10rem] @max-[44rem]/ports:shrink-0 ${PORTS_STACKED_NEXT}`}>
            {machine}
          </span>
          <span className={`shrink-0 tabular-nums text-[var(--text-secondary)] ${PORTS_STACKED_NEXT}`}>
            {i18n.language === "en" ? uptime : elapsed
              ? tr("services:elapsed_" + elapsed[2], { amount: elapsed[1] })
              : uptime === "now" ? tr("navigation:now") : uptime}
          </span>
        </span>
        <span className={`flex items-center justify-end gap-1.5 ${PORTS_ACTIONS}`}>
          <span className={`w-[54px] ${PORTS_ACTION_SLOT}`}>
            {!p.own && !system && !protocol && (
              <button onClick={onOpen} className={PORT_ACTION} title={tr("services:openPort", { port: p.port })}>
                {tr("services:open")}
              </button>
            )}
          </span>
          <span className={`w-[100px] ${PORTS_ACTION_SLOT}`}>
            {!p.own && (
              <button
                onClick={onCopy}
                className={PORT_ACTION}
                title={protocol ? tr("services:copyProtocol", { arg0: protocolUrl(protocol, p.port) }) : tr("services:copyPortUrl", { port: p.port })}
              >
                <CopyIcon />
                {tr("services:copyURL")}
              </button>
            )}
          </span>
          <span className={`w-[52px] ${PORTS_ACTION_SLOT}`}>
            {canStop && (
              <button onClick={onStop} className={PORT_ACTION} title={tr("services:stopPort", { service: p.service, project: p.projectLabel || p.project })}>
                {tr("services:stop")}
              </button>
            )}
            {canKill &&
              (system || protocol ? (
                <PortsKillMenu holder={holder} onKill={onKill} />
              ) : (
                <button onClick={onKill} className={PORT_DANGER} title={tr("services:endPid", { arg0: p.process || tr("services:theProcess"), pid: p.pid })}>
                  {tr("services:kill")}
                </button>
              ))}
          </span>
        </span>
      </div>
      {fix && (
        <div className={`${PORTS_GRID} -mt-1 px-4 pb-2.5`}>
          <p className="col-span-5 col-start-2 flex items-start gap-1.5 text-[12px] leading-snug text-[var(--text-secondary)] @max-[44rem]/ports:col-span-2">
            <Info size={13} className="mt-px shrink-0 text-[var(--text-muted)]" />
            {fix}
          </p>
        </div>
      )}
    </div>
  );
}
