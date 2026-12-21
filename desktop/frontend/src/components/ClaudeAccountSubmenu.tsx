import { useCoreText } from "../i18n";
import { accountLabel } from "../claudePoolText";
import { useAccountUsage } from "../hooks/useAccountUsage";
import { useClaudeAccountsOf } from "../hooks/useClaudeAccountsOf";
import { peerSlugOf } from "../peer/markers";
import { MAIN_POOL, poolForProjectKey } from "../store/claudePool";
import type { ClaudeAccountChoice, ProjectInfo } from "../types";
import { ClaudeAccountMenuRow } from "./ClaudeAccountMenuRow";
import { CornerUpLeftIcon, RefreshIcon, SettingsIcon, UserIcon } from "./icons";
import { ContextMenuItem } from "./ui/ContextMenuItem";
import { ContextMenuSeparator } from "./ui/ContextMenuSeparator";
import { ContextMenuSubmenu } from "./ui/ContextMenuSubmenu";

const MAIN_LOGIN = "default";

export type ClaudeOwnChoice = Pick<ProjectInfo, "claudeAccount" | "claudeAccounts">;

function usesMainAccounts(own: ClaudeOwnChoice | undefined, isCopy: boolean): boolean {
  if (own?.claudeAccount !== undefined) return false;
  if (own?.claudeAccounts === undefined) return !isCopy;
  return own.claudeAccounts.length === 0;
}

function followsParent(own: ClaudeOwnChoice | undefined): boolean {
  return own?.claudeAccount === undefined && own?.claudeAccounts === undefined;
}

interface ClaudeAccountSubmenuProps {
  // The project, whose machine's accounts are the ones offered.
  projectName: string;
  // The project's own keys; both undefined when it sets neither.
  own?: ClaudeOwnChoice;
  // A copy can follow its parent's choice instead of holding one of its own.
  isCopy: boolean;
  // The parent's own keys, named on the "Same as parent" row.
  parent?: ClaudeOwnChoice;
  onPick: (choice: ClaudeAccountChoice) => void;
  // Opens the dialog for an ordered list of accounts.
  onChooseList: () => void;
  onManage: () => void;
  onClose: () => void;
}

/** "Claude account ▸": which login new Claude sessions in this project use —
 *  the main accounts from Settings, one account always, or its own list —
 *  with each account's usage beside it, as the sidebar shows it. */
export function ClaudeAccountSubmenu({
  projectName,
  own,
  isCopy,
  parent,
  onPick,
  onChooseList,
  onManage,
  onClose,
}: ClaudeAccountSubmenuProps) {
  const tr = useCoreText();
  const machine = useClaudeAccountsOf(projectName);
  const usageOf = useAccountUsage(peerSlugOf(projectName));
  if (!machine || machine.accounts.length === 0) return null;
  const { accounts, statuses, pool } = machine;

  const then = (fn: () => void) => () => {
    fn();
    onClose();
  };
  const label = (id: string) => accountLabel(id, pool, accounts);
  const sameAsName = (id: string) => {
    const other = statuses[id]?.sameAs;
    return other && label(other);
  };
  const choiceText = (c: ClaudeOwnChoice | undefined): string => {
    if (c?.claudeAccount !== undefined) return c.claudeAccount === "" ? tr("workspace:mainLogin") : label(c.claudeAccount);
    if (c?.claudeAccounts?.length) return c.claudeAccounts.map(label).join(", ");
    return tr("workspace:mainAccounts");
  };
  const mainNow = (() => {
    if (!pool?.active) return tr("workspace:mainLogin");
    const current = poolForProjectKey(pool, MAIN_POOL)?.current;
    const name = current ? label(current) : tr("workspace:mainLogin");
    return pool.paused ? tr("workspace:pausedName", { name }) : name;
  })();
  const list = own?.claudeAccount === undefined ? own?.claudeAccounts ?? [] : [];

  return (
    <ContextMenuSubmenu label={tr("workspace:claudeAccount")} icon={<UserIcon />}>
      <div className="w-64">
        {isCopy && (
          <>
            <ContextMenuItem
              label={tr("workspace:sameAsParent")}
              selected={followsParent(own)}
              icon={<CornerUpLeftIcon />}
              trailing={<span className="text-[10px]">{choiceText(parent)}</span>}
              onClick={then(() => onPick({ kind: "parent" }))}
            />
            <ContextMenuSeparator />
          </>
        )}
        <ContextMenuItem
          label={tr("workspace:mainAccounts")}
          selected={usesMainAccounts(own, isCopy)}
          icon={<RefreshIcon />}
          trailing={<span className="text-[10px]">{mainNow}</span>}
          onClick={then(() => onPick({ kind: "main" }))}
        />
        <ContextMenuSeparator />
        <div className="px-3 pb-0.5 pt-1 text-[10px] uppercase tracking-[0.06em] text-[var(--text-muted)]">
          {tr("workspace:alwaysUseOneAccount")}
        </div>
        <ClaudeAccountMenuRow
          label={tr("workspace:mainLoginOnly")}
          signedIn={statuses[MAIN_LOGIN]?.signedIn !== false}
          usage={usageOf(MAIN_LOGIN)}
          current={own?.claudeAccount === ""}
          currentTag={tr("workspace:inUse")}
          onClick={then(() => onPick({ kind: "pin", id: "" }))}
        />
        {accounts.map((a) => (
          <ClaudeAccountMenuRow
            key={a.id}
            label={a.label}
            signedIn={statuses[a.id]?.signedIn !== false}
            usage={usageOf(a.id)}
            current={own?.claudeAccount === a.id}
            currentTag={tr("workspace:inUse")}
            sameAsName={sameAsName(a.id)}
            onClick={then(() => onPick({ kind: "pin", id: a.id }))}
          />
        ))}
        <ContextMenuSeparator />
        <ContextMenuItem
          label={tr("workspace:chooseAccounts")}
          selected={list.length > 0}
          icon={<UserIcon />}
          trailing={
            list.length > 0 && <span className="max-w-24 truncate text-[10px]">{list.map(label).join(", ")}</span>
          }
          onClick={then(onChooseList)}
        />
        <ContextMenuSeparator />
        <ContextMenuItem label={tr("workspace:manageAccounts")} icon={<SettingsIcon />} onClick={then(onManage)} />
      </div>
    </ContextMenuSubmenu>
  );
}
