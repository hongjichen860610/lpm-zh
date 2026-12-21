import { useCoreText } from "../i18n";
import { useEffect, useMemo, useState } from "react";
import { Network } from "lucide-react";
import { SetCopyPorts } from "../../bridge/commands";
import { COPY_PORT_STEP, fixedHint, nextSlots, portedServices, portPlan } from "../copyPorts";
import { toast } from "../notifications/toast";
import { useAppStore } from "../store/app";
import type { ProjectInfo } from "../types";
import { findParentProject, projectDisplayName } from "./ProjectNameDisplay";
import { SwitchRow } from "./SwitchRow";

interface CopyPortsRowProps {
  project: ProjectInfo;
  // How many copies the dialog is about to make.
  count: number;
  isWorktree: boolean;
}

// In the Duplicate and New worktree dialogs' Options: every copy of the
// project on ports of its own, so they can all run at once. The choice is the
// original's and saves as soon as it's flipped, like the files worktrees bring.
export function CopyPortsRow({ project, count, isWorktree }: CopyPortsRowProps) {
  const tr = useCoreText();
  const projects = useAppStore((s) => s.projects);
  const original = findParentProject(project, projects) ?? project;
  const services = useMemo(() => portedServices(original), [original]);
  const step = project.copyPorts ?? COPY_PORT_STEP;
  const [on, setOn] = useState(Boolean(project.copyPorts));
  useEffect(() => setOn(Boolean(project.copyPorts)), [project.copyPorts]);
  const slots = useMemo(() => {
    const copies = projects.filter((p) => findParentProject(p, projects)?.name === original.name);
    return nextSlots(copies, step, Math.max(count, 1));
  }, [projects, original.name, step, count]);

  if (project.isRemote || services.length === 0) return null;
  const name = projectDisplayName(original);
  const copies = isWorktree ? tr("git:worktree") : tr("git:copyNoun");

  const flip = (next: boolean) => {
    setOn(next);
    SetCopyPorts(project.name, next ? step : null).catch((err: unknown) => {
      setOn(!next);
      toast.error(tr("git:portsError", { name, error: String(err) }));
    });
  };

  return (
    <div>
      <SwitchRow
        checked={on}
        onChange={flip}
        icon={<Network size={18} />}
        title={tr("git:separatePorts", { item: copies })}
        description={
          on
            ? tr("git:portStep", { step, item: copies, name })
            : tr("git:sharedPorts", { name })
        }
      />
      {on && (
        <ul className="flex flex-col gap-0.5 pb-3 pl-[60px] pr-4 font-mono text-[11px]">
          {services.map((s) => (
            <li key={s.name} className="flex min-w-0 gap-2" title={s.fixed ? fixedHint(s.port) : undefined}>
              <span className="w-20 shrink-0 truncate text-[var(--text-secondary)]">{s.name}</span>
              <span className="min-w-0 truncate text-[var(--text-muted)]">
                {s.port} → {portPlan(s.port, slots, step)}
              </span>
              {s.fixed && <span className="shrink-0 font-sans text-[var(--accent-amber)]">{tr("git:fixedPort")} {s.port} {tr("git:itself")}</span>}
            </li>
          ))}
          <li className="pt-1 font-sans text-[11px] leading-snug text-[var(--text-muted)]">
            {tr("git:servicePort")} <span className="font-mono">$PORT</span>{tr("git:otherPorts")}{" "}
            <span className="font-mono">$LPM_PORT_&lt;SERVICE&gt;</span> {tr("git:remainingPorts")}
          </li>
        </ul>
      )}
    </div>
  );
}
