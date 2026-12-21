import { useCoreText } from "../i18n";
import { formatBytes } from "../syncApi";
import { askerLabel, type AgentCopyRequest } from "../peer/agentFilesWords";
import { AgentRequestRows } from "./AgentRequestRows";
import { useAppStore } from "../store/app";
import { displayNameForProjectName } from "./ProjectNameDisplay";

// What a copy an agent asked for would move, for the approval dialog
// (AgentFilesApproval).
export function AgentCopyDetails({ request }: { request: AgentCopyRequest }) {
  const tr = useCoreText();

  const project = useAppStore((s) => displayNameForProjectName(request.project, s.projects));
  return (
    <>
      <h2 className="text-base font-semibold text-[var(--text-primary)]">
        {tr(request.pulling ? "terminal:pullFiles" : "terminal:pushFiles", {
          agent: askerLabel({ ...request, project }), machine: request.machine, count: request.files,
        })}
      </h2>
      <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
        {formatBytes(request.bytes)}
        {request.replaces ? tr("terminal:replaces") : ""}{tr("terminal:copyWait")}
      </p>

      <AgentRequestRows
        rows={[
          [tr("terminal:fromPath"), request.from],
          [tr("terminal:toPath"), request.to],
        ]}
      />

      {request.sensitive.length > 0 && (
        <div className="mt-3 rounded-lg border border-[var(--accent-amber)]/30 bg-[var(--accent-amber)]/10 px-3 py-2.5 text-[12px] leading-snug text-[var(--accent-amber-text)]">
          <p className="font-medium">{tr("terminal:sensitive")}</p>
          <ul className="mt-1 space-y-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
            {request.sensitive.map((path) => (
              <li key={path} className="break-all">
                {path}
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
