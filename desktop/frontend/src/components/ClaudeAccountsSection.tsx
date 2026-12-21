import { useCoreText } from "../i18n";
import { useEffect, useState, type ReactNode } from "react";
import { toast } from "../notifications/toast";
import { MAIN_LOGIN, accountLabel } from "../claudePoolText";
import { useAccountUsage } from "../hooks/useAccountUsage";
import { rowProps } from "../settings-registry";
import type { ClaudeAccount } from "../types";
import { ClaudeAccountListRow } from "./ClaudeAccountListRow";
import { ClaudeAccountMenu } from "./ClaudeAccountMenu";
import { ClaudeAccountsSetupGuide } from "./ClaudeAccountsSetupGuide";
import { ClaudeAddAccountModal } from "./ClaudeAddAccountModal";
import { ClaudeLoginModal } from "./ClaudeLoginModal";
import { ClaudeOrgAskRow } from "./ClaudeOrgAskRow";
import { ClaudeOtherMachinesNote } from "./ClaudeOtherMachinesNote";
import { ClaudeSameLoginNotice } from "./ClaudeSameLoginNotice";
import { ClaudeSwitchingControls } from "./ClaudeSwitchingControls";
import { ClaudeTurnOrder, type ClaudeAccountSummary } from "./ClaudeTurnOrder";
import { PlusIcon } from "./icons";
import { SettingsRow } from "./SettingsRow";
import { SettingsSection } from "./SettingsSection";
import { BTN_SECONDARY, BTN_SECONDARY_SM } from "./ui/buttons";
import { ConfirmDialog } from "./ui/ConfirmDialog";
import { useRowReach } from "./settings/settingsTarget";
import type { ClaudeAccountsSource } from "./settings/useClaudeAccountsSource";
import { sameLoginOf, sharedLogins } from "../store/accounts";

const BTN_SIGN_IN =
  "rounded-md bg-[var(--text-primary)] px-3 py-1.5 text-[11px] font-medium text-[var(--bg-primary)] transition-opacity hover:opacity-85";

/** Settings › Accounts & usage › Claude: every account lpm knows on the machine
 *  Settings shows, adding, renaming or removing them, and whether and in what
 *  order new sessions take turns across them. */
export function ClaudeAccountsSection({ source }: { source: ClaudeAccountsSource }) {
  const tr = useCoreText();
  const shows = useRowReach();
  const { accounts, statuses, usage, pool } = source;
  const usageOf = useAccountUsage(source.host);
  const [busy, setBusy] = useState(false);
  const [adding, setAdding] = useState(false);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<ClaudeAccount | null>(null);
  const [loginAccount, setLoginAccount] = useState<ClaudeAccount | null>(null);

  const { refresh } = source;
  useEffect(() => {
    void refresh();
  }, [refresh, accounts]);

  const run = async (fn: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    try {
      await fn();
    } catch {
      // The store already reported it.
    } finally {
      setBusy(false);
    }
  };

  const switching = pool && (accounts.length > 0 || pool.enabled) ? pool : null;
  const configDirSet = pool?.unavailable === "profile" || pool?.unavailable === "ambient";
  const logins = [MAIN_LOGIN, ...accounts.map((a) => a.id)];

  const poolAccount = (id: string) => pool?.accounts.find((a) => a.id === id);
  const extraAccount = (id: string) => accounts.find((a) => a.id === id);
  const signedInOf = (id: string) => poolAccount(id)?.signedIn ?? statuses[id]?.signedIn ?? false;

  const nameOf = (id: string) => accountLabel(id, pool, accounts);
  const sameAsName = (id: string) => {
    const other = sameLoginOf(id, statuses);
    return other && nameOf(other);
  };

  const copyId = async (id: string) => {
    try {
      await navigator.clipboard.writeText(id);
      toast.success(tr("workspace:accountIdCopied"));
    } catch {
      toast.error(tr("workspace:copyFailed"));
    }
  };

  const detailFor = (id: string): ReactNode => {
    if (!signedInOf(id)) return tr("workspace:notSignedIn");
    const email = poolAccount(id)?.email || statuses[id]?.email || tr("workspace:signedIn");
    const projects = usage[id] ?? [];
    if (projects.length === 0) return email;
    return (
      <>
        {email} ·{" "}
        <span title={tr("workspace:usedByProjects", { projects: projects.join(", ") })}>
          {tr("workspace:projectCount", { count: projects.length })}
        </span>
      </>
    );
  };

  const summary = (id: string): ClaudeAccountSummary => ({
    label: nameOf(id),
    signedIn: signedInOf(id),
    planLabel: poolAccount(id)?.planLabel,
    detail: detailFor(id),
  });

  const accountProps = (id: string) => {
    const extra = extraAccount(id);
    const sameAs = statuses[id]?.sameAs;
    return {
      ...summary(id),
      detail: (
        <>
          {detailFor(id)}
          {sameAs && <span className="text-[var(--accent-amber-text)]"> {tr("workspace:sameLoginAsAlt")} {nameOf(sameAs)}</span>}
        </>
      ),
      usage: signedInOf(id) ? usageOf(id) : null,
      rename:
        extra && renaming === id
          ? {
              onCommit: (label: string) => {
                setRenaming(null);
                source.rename(id, label).catch((err) => toast.error(tr("workspace:failedToRenameAccountError", { error: err })));
              },
              onCancel: () => setRenaming(null),
            }
          : undefined,
      menu: extra ? (
        <ClaudeAccountMenu
          label={extra.label}
          onRename={() => setRenaming(id)}
          onCopyId={() => void copyId(id)}
          onRemove={() => setConfirmDelete(extra)}
        />
      ) : undefined,
    };
  };

  const signInButton = (id: string) => {
    const again = signedInOf(id);
    const account = id === MAIN_LOGIN ? { id, label: nameOf(id) } : extraAccount(id);
    const replacesLogin = id === MAIN_LOGIN || (again && !sameAsName(id));
    if (!account || (replacesLogin && !source.replacesLogins)) return null;
    return (
      <button
        type="button"
        className={again ? BTN_SECONDARY_SM : BTN_SIGN_IN}
        aria-label={again ? tr("workspace:signInAgainToAccount", { account: account.label }) : undefined}
        onClick={() => setLoginAccount(account)}
      >
        {again ? tr("workspace:signInAgain") : tr("workspace:signIn")}
      </button>
    );
  };

  return (
    <>
      <SettingsSection title="Claude">
        <ClaudeAccountsSetupGuide accounts={accounts} statuses={statuses} usage={usage} pool={pool} />
        <SettingsRow {...rowProps("ai.accounts")}>{null}</SettingsRow>
        {sharedLogins(logins, statuses).map((ids) => (
          <ClaudeSameLoginNotice key={ids[0]} names={ids.map(nameOf)} />
        ))}
        <div>
          {logins.map((id) => (
            <ClaudeAccountListRow
              key={id}
              {...accountProps(id)}
              chips={[]}
              actions={signInButton(id)}
            />
          ))}
        </div>
        {!source.host && <ClaudeOtherMachinesNote />}
        <SettingsRow
          label={tr("workspace:addAccount")}
          description={tr("workspace:anotherClaudeLoginLikeWorkOrPersonal")}
        >
          <button onClick={() => setAdding(true)} className={`${BTN_SECONDARY} flex items-center gap-1.5`}>
            <PlusIcon />
            {tr("workspace:add")}
          </button>
        </SettingsRow>
        {accounts.length > 0 && (!source.host || source.askOrg !== undefined) && shows("ai.askOrgAccount") && (
          <ClaudeOrgAskRow refresh={refresh} />
        )}
        {switching && shows("ai.accountSwitching") && (
          <>
            <ClaudeSwitchingControls pool={switching} source={source} busy={busy} run={run} />
            <ClaudeTurnOrder
              pool={switching}
              source={source}
              busy={busy}
              run={run}
              account={summary}
              signInButton={(id) => (signedInOf(id) ? null : signInButton(id))}
            />
          </>
        )}
      </SettingsSection>
      {configDirSet && (
        <div className="mt-3 flex items-start gap-2 px-1 text-[10px] leading-relaxed text-[var(--text-muted)]">
          <span className="mt-px shrink-0 rounded border border-[var(--border)] px-1.5 py-px font-medium uppercase tracking-wide">
            {tr("workspace:note")}
          </span>
          <p>
            {tr("workspace:removeAManuallySet")} <code className="text-[var(--text-secondary)]">CLAUDE_CONFIG_DIR</code> {tr("workspace:fromYourShellProfileLoginShellsRe")}
          </p>
        </div>
      )}

      <ConfirmDialog
        open={confirmDelete !== null}
        title={tr("workspace:removeAccount")}
        variant="destructive"
        confirmLabel={tr("workspace:removeAlt")}
        body={
          <>
            {tr("workspace:removeAlt")} <span className="font-medium text-[var(--text-primary)]">{confirmDelete?.label}</span>{tr("workspace:itWillBeSignedOutAndIts")}{" "}
            {confirmDelete && (usage[confirmDelete.id]?.length ?? 0) > 0 ? (
              <>
                {tr("workspace:usedBy")}{" "}
                <span className="font-medium text-[var(--text-primary)]">{usage[confirmDelete.id].join(", ")}</span>{" "}
                {tr("workspace:theyWillUseYourOtherAccountsInstead")}
              </>
            ) : (
              <>{tr("workspace:projectsAssignedToItWillUseYour")}</>
            )}
          </>
        }
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => {
          if (confirmDelete) {
            source
              .remove(confirmDelete.id)
              .then(refresh)
              .catch((err) => toast.error(tr("workspace:failedToRemoveAccountError", { error: err })));
          }
          setConfirmDelete(null);
        }}
      />

      {adding && (
        <ClaudeAddAccountModal
          takenNames={[tr("workspace:mainLogin"), ...accounts.map((a) => a.label)]}
          onClose={() => setAdding(false)}
          onAdd={async (label) => {
            try {
              const account = await source.add(label);
              setAdding(false);
              setLoginAccount(account);
            } catch (err) {
              toast.error(tr("workspace:failedToAddAccountError", { error: err }));
            }
          }}
        />
      )}

      {loginAccount && (
        <ClaudeLoginModal
          account={loginAccount}
          startLogin={source.startLogin}
          status={{
            signedIn: signedInOf(loginAccount.id),
            email: poolAccount(loginAccount.id)?.email || statuses[loginAccount.id]?.email || "",
            planLabel: poolAccount(loginAccount.id)?.planLabel ?? "",
            sameAsName: sameAsName(loginAccount.id),
          }}
          refresh={refresh}
          onClose={() => setLoginAccount(null)}
        />
      )}
    </>
  );
}
