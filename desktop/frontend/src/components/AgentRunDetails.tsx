import { useCoreText } from "../i18n";
import { askerLabel, type AgentRunRequest } from "../peer/agentFilesWords";
import { AgentRequestRows } from "./AgentRequestRows";
import { useAppStore } from "../store/app";
import { displayNameForProjectName } from "./ProjectNameDisplay";

const NOTE = "mt-3 text-[12px] leading-snug text-[var(--text-muted)]";

// What a command an agent asked to run on another computer would do, for the
// approval dialog (AgentFilesApproval).
export function AgentRunDetails({ request }: { request: AgentRunRequest }) {
  const tr = useCoreText();
  const project = useAppStore((s) => displayNameForProjectName(request.project, s.projects));
  const { machine } = request;
  const rows: [string, string][] = [[tr("terminal:requestRun"), request.command]];
  if (request.parts) rows.push([tr("terminal:requestParts"), tr("terminal:requestPartsCount", { parts: request.parts })]);
  rows.push([tr("terminal:requestIn"), request.cwd]);
  if (request.code) rows.push([tr("terminal:requestSend"), request.code]);
  if (request.setup) rows.push([tr("terminal:requestFirst"), request.setup]);
  if (request.brings?.length) rows.push([tr("terminal:requestBack"), request.brings.join("\n")]);
  return (
    <>
      <h2 className="text-base font-semibold text-[var(--text-primary)]">
        {tr("terminal:allowRun", { agent: askerLabel({ ...request, project }), machine })}
      </h2>
      <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
        {tr("terminal:itRunsAsYourAccountThereSo")}
        {request.code && tr("terminal:codeCopy")}
        {request.setup && tr("terminal:setup")}{" "}
        {request.code ? tr("terminal:noCode") : tr("terminal:noRun")}
      </p>

      <AgentRequestRows rows={rows} />

      {request.projectGrant ? (
        <p className={NOTE}>
          {tr("terminal:grantProject", { project, machine })}
        </p>
      ) : (
        request.tabGrant && (
          <p className={NOTE}>
            {tr("terminal:grantTab", { machine })}
          </p>
        )
      )}
    </>
  );
}
