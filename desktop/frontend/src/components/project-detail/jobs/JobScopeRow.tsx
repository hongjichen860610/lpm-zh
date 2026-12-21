import { i18n, useCoreText } from "../../../i18n";
import type { ComponentProps } from "react";
import { Bell, BellOff, Lock, LockOpen } from "lucide-react";
import { RowSelect } from "./RowSelect";
import { JobRunsInMenu } from "./JobRunsInMenu";
import { JobMachinesMenu } from "./JobMachinesMenu";
import { JobSendToMenu } from "./JobSendToMenu";
import { JobMemoryToggle } from "./JobMemoryToggle";
import { JobAccountMenu } from "./JobAccountMenu";
import type { JobAccountDialog } from "./JobAccountDialogs";
import type { JobDraft } from "../../../jobsFormat";
import { isIssueEvent } from "../../../jobsEvents";
import {
  LPM_DESTINATION,
  canConnect,
  sendToReady,
  serviceLabel,
  splitSendTo,
} from "../../../sendTo";
import type { ConnectIntent } from "../../../sendToConnectors";
import { useSendToLinks } from "../../../hooks/useSendToLinks";
import { useJobAccount } from "../../../hooks/useJobAccount";

const ACCESS: { value: JobDraft["access"]; label: string }[] = [
  { value: "full", get label() { return i18n.t("workflow:fullAccess"); } },
  { value: "read", get label() { return i18n.t("workflow:readOnly"); } },
];

const REPORT: { value: "every" | "found"; label: string }[] = [
  { value: "every", get label() { return i18n.t("workflow:reportEveryRun"); } },
  { value: "found", get label() { return i18n.t("workflow:onlyReportFindings"); } },
];

// Where the job runs, what an agent may do there, which of its runs get
// reported and where to, as buttons under the run box, with a note for anything
// about them that isn't obvious.
export function JobScopeRow({
  draft,
  patch,
  onScope,
  options,
  lockedScope,
  canDuplicate,
  skippedCopies,
  problem,
  onConnect,
  onAccountDialog,
  claude,
  machines,
  host,
}: {
  draft: JobDraft;
  patch: (values: Partial<JobDraft>) => void;
  onScope: (targets: string[]) => void;
  options: { value: string; label: string }[];
  lockedScope?: string;
  canDuplicate: boolean;
  skippedCopies: string[];
  problem: boolean;
  // Opens the dialog that links an outside service, or adds one of its chats,
  // without leaving the job.
  onConnect: (service: string, intent: ConnectIntent) => void;
  // Opens adding a Claude account, or signing in to one, over the editor.
  onAccountDialog: (dialog: JobAccountDialog) => void;
  // Whether a prompt run's agent is Claude Code, the one with accounts to pick.
  claude: boolean;
  // The machine the job runs on: a connected one's slug, or null for this one.
  host: string | null;
  // The computers the job runs on, where there is more than one to pick from.
  machines?: ComponentProps<typeof JobMachinesMenu>;
}) {
  const tr = useCoreText();
  const links = useSendToLinks(host);
  const unready = draft.sendTo.filter((id) => sendToReady(id, links) === false);
  const standalone = !draft.everyProject && draft.targets.length === 0;
  const jobAccount = useJobAccount(
    draft.claudeAccount,
    { targets: draft.targets, everyProject: draft.everyProject },
    host,
  );
  const account = draft.runMode === "prompt" && claude ? jobAccount : null;
  const signedOut = account?.signedOut ?? null;
  const notes = [
    skippedCopies.length > 0 &&
      tr("workflow:anAutomationThatRunsInMoreThan", { names: listNames(skippedCopies) }),
    canDuplicate && draft.duplicateMode !== "none" && copyNote(draft),
    draft.runMode === "prompt" &&
      draft.quiet &&
      tr("workflow:aRunThatFindsNothingLeavesNo"),
    draft.sendTo.length > 0 &&
      !draft.sendTo.includes(LPM_DESTINATION) &&
      tr("workflow:lpmWonTNotifyYouAboutThis"),
    account?.note,
  ].filter((n): n is string => Boolean(n));

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center gap-2">
        {draft.runMode === "prompt" && (
          <JobMemoryToggle
            value={draft.memory}
            readOnly={draft.access === "read"}
            onChange={(memory) => patch({ memory })}
          />
        )}
        {machines && <JobMachinesMenu {...machines} />}
        <JobRunsInMenu
          targets={draft.targets}
          onTargets={onScope}
          options={options}
          lockedScope={lockedScope}
          duplicateMode={draft.duplicateMode}
          onDuplicateMode={(duplicateMode) => patch({ duplicateMode })}
          canDuplicate={canDuplicate}
          problem={problem}
        />
        {account && (
          <JobAccountMenu
            account={account}
            value={draft.claudeAccount}
            standalone={standalone}
            host={host}
            onChange={(claudeAccount) => patch({ claudeAccount })}
            onAdd={() => onAccountDialog({ kind: "add" })}
          />
        )}
        {draft.runMode === "prompt" && (
          <RowSelect
            variant="pill"
            icon={draft.access === "read" ? <Lock size={13} /> : <LockOpen size={13} />}
            ariaLabel={tr("workflow:access")}
            value={draft.access}
            onChange={(v) => patch({ access: v as JobDraft["access"] })}
            options={ACCESS}
          />
        )}
        {draft.runMode === "prompt" && (
          <RowSelect
            variant="pill"
            icon={draft.quiet ? <BellOff size={13} /> : <Bell size={13} />}
            ariaLabel={tr("workflow:whichRunsToReport")}
            value={draft.quiet ? "found" : "every"}
            onChange={(v) => patch({ quiet: v === "found" })}
            options={REPORT}
          />
        )}
        <JobSendToMenu
          value={draft.sendTo}
          onChange={(sendTo) => patch({ sendTo })}
          links={links}
          onConnect={onConnect}
        />
      </div>
      {notes.map((note) => (
        <p key={note} className="px-1 text-[12px] leading-snug text-[var(--text-muted)]">
          {note}
        </p>
      ))}
      {signedOut && (
        <p className="px-1 text-[12px] leading-snug text-[var(--accent-amber-text)]">
          {signedOut.label} {tr("workflow:isnTSignedInSoItsRuns")}{" "}
          <button
            type="button"
            onClick={() => onAccountDialog({ kind: "signIn", account: signedOut })}
            className="font-medium text-[var(--accent-cyan-text)] hover:underline"
          >
            {tr("workflow:signIn")}
          </button>
        </p>
      )}
      {unready.map((id) => {
        const { service, key } = splitSendTo(id);
        const label = serviceLabel(service);
        const linked = links[service]?.connected;
        return (
          <p key={id} className="px-1 text-[12px] leading-snug text-[var(--accent-amber-text)]">
            {linked && key
              ? tr("workflow:keyIsnTOneOfYourLabel", { key, label })
              : tr("workflow:labelIsnTConnectedYet", { label })}
            {linked && key ? (
              <button
                type="button"
                onClick={() => patch({ sendTo: draft.sendTo.filter((x) => x !== id) })}
                className="font-medium text-[var(--accent-cyan-text)] hover:underline"
              >
                {tr("workflow:stopSendingThere")}
              </button>
            ) : (
              canConnect(id) && (
                <button
                  type="button"
                  onClick={() => onConnect(service, "connect")}
                  className="font-medium text-[var(--accent-cyan-text)] hover:underline"
                >
                  {tr("workflow:connect")} {label}
                </button>
              )
            )}
          </p>
        );
      })}
    </div>
  );
}

// "Foo", "Foo and Bar", "Foo, Bar and 3 more".
function listNames(names: string[]): string {
  if (names.length <= 2) return names.join(i18n.t("workflow:and"));
  return i18n.t("workflow:namesAndTotalMore", { names: names.slice(0, 2).join(", "), total: names.length - 2 });
}

function copyNote(draft: JobDraft): string {
  const kind = draft.duplicateMode === "worktree" ? "worktree" : "copy";
  if (draft.scheduleKind === "event" && isIssueEvent(draft.eventOn)) {
    return i18n.t("workflow:eachIssueGetsAKindOfIts", { kind });
  }
  return i18n.t("workflow:eachRunWorksInANewKind", { kind });
}
