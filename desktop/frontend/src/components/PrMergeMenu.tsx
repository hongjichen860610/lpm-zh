import { useCoreText } from "../i18n";
import { Check } from "lucide-react";
import { waitText, type MergeMode, type MergeStatus } from "../prMerge";
import type { PrMergeMethod } from "../types";
import { ContextMenuItem } from "./ui/ContextMenuItem";
import { ContextMenuSeparator } from "./ui/ContextMenuSeparator";

const HEADING = "px-3 pb-0.5 pt-1.5 text-[10px] font-medium uppercase tracking-wide text-[var(--text-muted)]";

const tick = (on: boolean) => <Check size={11} className={on ? "" : "opacity-0"} />;

/** The merge button's arrow menu: when to merge while checks run, how, and
 *  GitHub's "Bypass requirements" for someone allowed to. */
export function PrMergeMenu({
  status,
  mode,
  method,
  methods,
  running,
  base,
  onMode,
  onMethod,
}: {
  status: MergeStatus;
  mode: MergeMode | null;
  method: PrMergeMethod;
  methods: PrMergeMethod[];
  running: number;
  base: string;
  onMode: (mode: MergeMode | null) => void;
  onMethod: (method: PrMergeMethod) => void;
}) {
  const tr = useCoreText();
  return (
    <div role="menu" className="mt-1.5 overflow-hidden rounded-md border border-[var(--border)] py-0.5">
      {status.wait && (
        <>
          <div className={HEADING}>{tr("git:when")}</div>
          <ContextMenuItem
            checked={mode === "wait"}
            icon={tick(mode === "wait")}
            label={tr("git:onPass")}
            description={waitText(running, status.bypass, base)}
            onClick={() => onMode("wait")}
          />
          {status.now && (
            <ContextMenuItem
              checked={mode === "now"}
              icon={tick(mode === "now")}
              label={tr("git:now")}
              description={tr("git:noWait", { checks: tr("git:workingCount", { count: running }) })}
              onClick={() => onMode("now")}
            />
          )}
          <ContextMenuSeparator />
          <div className={HEADING}>{tr("git:how")}</div>
        </>
      )}
      {methods.map((m) => (
        <ContextMenuItem
          key={m}
          checked={m === method}
          icon={tick(m === method)}
          label={tr("git:mergeMethodLabel." + m)}
          onClick={() => onMethod(m)}
        />
      ))}
      {status.bypass && (
        <>
          <ContextMenuSeparator />
          <ContextMenuItem
            destructive
            checked={mode === "bypass"}
            icon={tick(mode === "bypass")}
            label={tr("git:bypass")}
            description={tr("git:mergeNow", { method: tr("git:mergeMethodLabel." + method) })}
            onClick={() => onMode(mode === "bypass" ? null : "bypass")}
          />
        </>
      )}
    </div>
  );
}
