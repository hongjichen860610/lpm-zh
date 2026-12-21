import { useCoreText } from "../i18n";
import { useEffect, useState } from "react";
import { needsAllowing } from "../claudeOrgAccount";
import { accountLabel } from "../claudePoolText";
import { useAccountUsage } from "../hooks/useAccountUsage";
import { useClaudeAccountsOf } from "../hooks/useClaudeAccountsOf";
import { peerSlugOf } from "../peer/markers";
import { useAppStore } from "../store/app";
import { openClaudeAccountSettings, setClaudeAccountChoice } from "../store/claudeAccountPin";
import { poolForProject, unconfirmedAccounts, useClaudePoolStore } from "../store/claudePool";
import { AccountUsageColumn } from "./AccountUsageColumn";
import { ChevronDownIcon, ChevronUpIcon } from "./icons";
import { displayNameForProjectName } from "./ProjectNameDisplay";
import { Modal } from "./ui/Modal";

const MAIN_LOGIN = "default";

const ARROW =
  "flex h-4 w-5 items-center justify-center rounded text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-active)] hover:text-[var(--text-primary)] disabled:pointer-events-none disabled:opacity-30";

/** "Choose accounts…" for one project: an ordered list its new Claude
 *  sessions take turns on. The project never uses accounts outside it. */
export function ClaudeAccountPoolDialog() {
  const tr = useCoreText();
  const project = useClaudePoolStore((s) => s.listDialogFor);
  const close = useClaudePoolStore((s) => s.closeListDialog);
  const askConsent = useClaudePoolStore((s) => s.askConsent);
  const consentOpen = useClaudePoolStore((s) => s.consentFor !== null);
  const machine = useClaudeAccountsOf(project);
  const projects = useAppStore((s) => s.projects);
  const usageOf = useAccountUsage(project && peerSlugOf(project));
  const [ticked, setTicked] = useState<string[]>([]);

  const info = projects.find((p) => p.name === project);
  useEffect(() => {
    if (project) setTicked(info?.claudeAccount === undefined ? info?.claudeAccounts ?? [] : []);
    // Seed once per opening; later project updates must not clobber edits.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project]);

  if (!project || !machine?.pool) return null;
  const { pool, accounts } = machine;
  const slug = peerSlugOf(project);

  const max = pool.maxMembers;
  const ids = [MAIN_LOGIN, ...accounts.map((a) => a.id)];
  const rows = [...ticked, ...ids.filter((id) => !ticked.includes(id))];
  const accountOf = (id: string) => pool.accounts.find((a) => a.id === id);
  const usable = (id: string) => {
    if (!accountOf(id)?.signedIn) return tr("workspace:signInFirst");
    return needsAllowing(pool, id) ? tr("workspace:allowItUnderSettingsClaudeAccountsFirst") : null;
  };
  const toggle = (id: string, on: boolean) =>
    setTicked((t) => (on ? (t.length < max ? [...t, id] : t) : t.filter((x) => x !== id)));
  const move = (i: number, d: -1 | 1) =>
    setTicked((t) => {
      const next = [...t];
      [next[i], next[i + d]] = [next[i + d], next[i]];
      return next;
    });
  const name = displayNameForProjectName(project, projects);
  const current = poolForProject(pool, project)?.current;

  // Every account that may take turns is confirmed as the user's own first,
  // whether or not switching is on yet.
  const save = async () => {
    const ids = ticked;
    const write = async () => {
      if (await setClaudeAccountChoice(project, { kind: "list", ids })) close();
    };
    const unconfirmed = unconfirmedAccounts(pool, ids);
    if (unconfirmed.length > 0) {
      askConsent({
        patch: {},
        members: unconfirmed,
        onDone: write,
        host: slug ? { slug, pool, accounts } : undefined,
      });
      return;
    }
    await write();
  };

  return (
    <Modal
      open
      onClose={close}
      closeOnEscape={!consentOpen}
      zIndexClassName="z-[55]"
      contentClassName="w-[480px] max-w-[92vw] rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] p-5 shadow-xl"
    >
      <h3 className="mb-1 text-[15px] font-semibold text-[var(--text-primary)]">{tr("workspace:claudeAccountsFor")} {name}</h3>
      <p className="mb-3 text-[12.5px] leading-relaxed text-[var(--text-secondary)]">
        {tr("workspace:newSessionsStartOnTheFirstTicked")} {max}.
      </p>
      <div className="mb-3 divide-y divide-[var(--border)] overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)]">
        {rows.map((id) => {
          const on = ticked.includes(id);
          const i = ticked.indexOf(id);
          const blocked = usable(id);
          const account = accountOf(id);
          const usage = on ? usageOf(id) : null;
          return (
            <div key={id} className="flex items-center gap-3 px-3 py-2 text-[12.5px]">
              <input
                type="checkbox"
                aria-label={tr("workspace:useAccount", { account: accountLabel(id, pool, accounts) })}
                checked={on}
                disabled={(!on && (!!blocked || ticked.length >= max))}
                onChange={(e) => toggle(id, e.target.checked)}
              />
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5">
                  <span className="truncate text-[var(--text-primary)]">{accountLabel(id, pool, accounts)}</span>
                  {account?.planLabel && (
                    <span className="shrink-0 rounded border border-[var(--border)] px-1 text-[9px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                      {account.planLabel}
                    </span>
                  )}
                  {on && current === id && (
                    <span className="shrink-0 rounded-full bg-[color-mix(in_srgb,var(--accent-claude)_16%,transparent)] px-1.5 text-[10px] text-[var(--accent-claude-text)]">
                      {tr("workspace:newSessions")}
                    </span>
                  )}
                </span>
                <span className="block truncate text-[11px] text-[var(--text-muted)]">
                  {blocked ?? account?.email}
                </span>
              </span>
              {usage && <AccountUsageColumn usage={usage} className="w-28" />}
              {on ? (
                <span className="flex shrink-0 flex-col">
                  <button type="button" className={ARROW} disabled={i === 0} onClick={() => move(i, -1)} aria-label={tr("workspace:moveUp")}>
                    <ChevronUpIcon />
                  </button>
                  <button
                    type="button"
                    className={ARROW}
                    disabled={i === ticked.length - 1}
                    onClick={() => move(i, 1)}
                    aria-label={tr("workspace:moveDown")}
                  >
                    <ChevronDownIcon />
                  </button>
                </span>
              ) : (
                <span className="w-5 shrink-0" />
              )}
            </div>
          );
        })}
      </div>
      {!pool.enabled && (
        <p className="text-[11.5px] text-[var(--text-muted)]">
          {tr("workspace:switchingIsOffSoNewSessionsUse")}{" "}
          <button
            type="button"
            className="text-[var(--text-secondary)] underline-offset-2 hover:underline"
            onClick={() => {
              close();
              openClaudeAccountSettings(slug);
            }}
          >
            {tr("workspace:turnItOnInSettings")}
          </button>
        </p>
      )}
      <div className="mt-4 flex justify-end gap-2">
        <button
          type="button"
          onClick={close}
          className="rounded-md border border-[var(--border)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-active)]"
        >
          {tr("workspace:cancel")}
        </button>
        <button
          type="button"
          disabled={ticked.length === 0}
          onClick={() => void save()}
          className="rounded-md bg-[var(--text-primary)] px-3 py-1.5 text-xs font-medium text-[var(--bg-primary)] transition-opacity hover:opacity-85 disabled:opacity-40"
        >
          {tr("workspace:save")}
        </button>
      </div>
    </Modal>
  );
}
