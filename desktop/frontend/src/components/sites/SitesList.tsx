import { useCoreText } from "../../i18n";
import { useState } from "react";
import { Plus } from "lucide-react";
import {
  LoginAdd,
  LoginEdit,
  LoginRemove,
  SiteSignedIn,
  SiteSignIn,
  SiteSignOut,
} from "../../../bridge/commands";
import { MACHINE } from "../../i18n/machineLabels";
import type { LoginInput, SiteRow } from "../../sites";
import { toast } from "../../notifications/toast";
import { BTN_SECONDARY_SM } from "../ui/buttons";
import { CARD_CLASS } from "../ui/fields";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import { ContextMenuItem } from "../ui/ContextMenuItem";
import { ContextMenuShell } from "../ui/ContextMenuShell";
import { ChromeImportDialog } from "./ChromeImportDialog";
import { LoginDialog } from "./LoginDialog";
import {
  SiteRowView,
  SITES_ROW,
  SITES_TABLE,
  SITES_WIDE_ONLY,
  type SiteRowState,
} from "./SiteRowView";
import { SitesSectionTitle } from "./SitesSectionTitle";

const HEAD = "text-[11px] font-medium text-[var(--text-muted)]";

// The sites a project's agents can sign in to, and signing in, out, adding,
// changing and removing logins by hand.
export function SitesList({
  project,
  nameOf,
  rows,
  projects,
  touchId,
  myChrome,
  onServer = false,
}: {
  project: string;
  /** A project as the sidebar names it. */
  nameOf: (project: string) => string;
  rows: SiteRow[];
  projects: string[];
  touchId: boolean;
  myChrome: boolean;
  /** A paired server's project: nobody can sign in on it by hand, and its logins aren't shared. */
  onServer?: boolean;
}) {
  const tr = useCoreText();
  const name = nameOf(project);
  const [states, setStates] = useState<Record<string, SiteRowState>>({});
  const [menu, setMenu] = useState<{
    row: SiteRow;
    anchor: HTMLElement;
  } | null>(null);
  const [form, setForm] = useState<{
    editing: SiteRow | null;
    site: string;
  } | null>(null);
  const [removing, setRemoving] = useState<SiteRow | null>(null);
  const [importing, setImporting] = useState(false);

  const setState = (site: string, state: SiteRowState) =>
    setStates((cur) => ({ ...cur, [site]: state }));

  const signIn = async (row: SiteRow) => {
    setState(row.site, "busy");
    try {
      const { how, note } = await SiteSignIn(project, row.site);
      if (how === "done") {
        setState(row.site, "idle");
        toast.success(tr("connected:nameSAgentsAreSignedInTo", { name, site: row.site }));
        return;
      }
      setState(row.site, "waiting");
      const next =
        how === "finish"
          ? tr("connected:finishSigningInToSiteInThe", { site: row.site })
          : tr("connected:signInToSiteInTheBrowser", { site: row.site });
      if (note) toast.error(note, { description: next });
      else toast.info(next);
    } catch (err) {
      setState(row.site, "idle");
      toast.error(tr("connected:couldnTSignInToSite", { site: row.site }), {
        description: String(err),
      });
    }
  };

  const done = (row: SiteRow, finished: boolean) => {
    setState(row.site, "idle");
    void SiteSignedIn(project, row.site, finished).catch(() => undefined);
  };

  const signOut = async (row: SiteRow) => {
    setState(row.site, "busy");
    try {
      await SiteSignOut(project, row.site);
    } catch (err) {
      toast.error(tr("connected:couldnTSignOutOfSite", { site: row.site }), {
        description: String(err),
      });
    } finally {
      setState(row.site, "idle");
    }
  };

  const save = async (login: LoginInput) => {
    try {
      if (form?.editing) await LoginEdit(project, form.editing.loginId, login);
      else await LoginAdd(project, login);
      toast.success(tr("connected:savedTheLoginForSite", { site: login.site }));
      return true;
    } catch (err) {
      toast.error(tr("connected:couldnTSaveTheLogin"), { description: String(err) });
      return false;
    }
  };

  const remove = async (row: SiteRow) => {
    try {
      await LoginRemove(project, row.loginId);
    } catch (err) {
      toast.error(tr("connected:couldnTRemoveTheLogin"), { description: String(err) });
    }
  };

  const everyone = (row: SiteRow) => row.sharedWith.includes("*");
  const removingOwner = removing ? nameOf(removing.owner) : "";

  return (
    <section className="flex flex-col gap-3">
      <SitesSectionTitle
        title={tr("connected:sitesNameSAgentsCanSignIn", { name })}
        caption={
          onServer
            ? tr("connected:keptOnMachineWhenAnAgentAsks", { machine: MACHINE.thisMachine })
            : `Its own logins first, then shared ones. Other projects never see ${name}'s logins. While the agent browser is open, lpm checks each site every hour.`
        }
        actions={
          <>
            <button
              type="button"
              className={BTN_SECONDARY_SM}
              onClick={() => setImporting(true)}
            >
              {tr("connected:importFromChrome")}
            </button>
            <button
              type="button"
              className={`${BTN_SECONDARY_SM} inline-flex items-center gap-1`}
              onClick={() => setForm({ editing: null, site: "" })}
            >
              <Plus size={13} />
              {tr("connected:addLogin")}
            </button>
          </>
        }
      />
      <div className="@container">
        <div
          role="table"
          className={`${CARD_CLASS} ${SITES_TABLE} overflow-hidden`}
        >
          <div role="row" className={`${SITES_ROW} px-3 py-2`}>
            <span role="columnheader" className={HEAD}>
              {tr("connected:siteAndAccount")}
            </span>
            <span role="columnheader" className={HEAD}>
              {tr("connected:login")}
              <span className="hidden @min-[820px]:inline"> {tr("connected:belongsTo")}</span>
            </span>
            <span role="columnheader" className={HEAD}>
              {tr("connected:status")}
            </span>
            <span role="columnheader" className={`${HEAD} ${SITES_WIDE_ONLY}`}>
              {tr("connected:whenAnAgentNeedsIt")}
            </span>
            <span role="columnheader" className={`${HEAD} ${SITES_WIDE_ONLY}`}>
              {tr("connected:lastUsed")}
            </span>
            <span role="columnheader" className="sr-only">
              {tr("connected:actions")}
            </span>
          </div>
          {rows.map((row) => (
            <SiteRowView
              key={`${row.loginId}:${row.site}`}
              row={row}
              project={project}
              nameOf={nameOf}
              state={states[row.site] ?? "idle"}
              myChrome={myChrome}
              onServer={onServer}
              onSignIn={() => void signIn(row)}
              onSignOut={() => void signOut(row)}
              onDone={(finished) => done(row, finished)}
              onMenu={(anchor) => setMenu({ row, anchor })}
            />
          ))}
          {rows.length === 0 && (
            <p className="col-span-full border-t border-[var(--border)] px-3 py-6 text-center text-[12.5px] text-[var(--text-muted)]">
              {tr("connected:noSitesYetWhenAnAgentRuns")}
            </p>
          )}
        </div>
      </div>
      {menu && (
        <ContextMenuShell
          anchor={menu.anchor}
          trigger={menu.anchor}
          align="end"
          minWidth={200}
          onClose={() => setMenu(null)}
        >
          {menu.row.belongs === "none" && (
            <ContextMenuItem
              label={tr("connected:saveALogin")}
              onClick={() => (
                setForm({ editing: null, site: menu.row.site }),
                setMenu(null)
              )}
            />
          )}
          {menu.row.loginId && menu.row.mine && (
            <ContextMenuItem
              label={tr("connected:changeLogin")}
              onClick={() => (
                setForm({ editing: menu.row, site: "" }),
                setMenu(null)
              )}
            />
          )}
          {menu.row.loginId && (menu.row.mine || !everyone(menu.row)) && (
            <ContextMenuItem
              destructive
              label={menu.row.mine ? tr("connected:removeLogin") : tr("connected:stopUsingThisLogin")}
              onClick={() => (setRemoving(menu.row), setMenu(null))}
            />
          )}
          {menu.row.loginId && !menu.row.mine && everyone(menu.row) && (
            <ContextMenuItem
              label={tr("connected:sharedByOwnerWithAllProjects", { owner: nameOf(menu.row.owner) })}
              disabled
              onClick={() => undefined}
            />
          )}
        </ContextMenuShell>
      )}
      {form && (
        <LoginDialog
          project={project}
          nameOf={nameOf}
          editing={form.editing}
          site={form.site}
          projects={projects}
          touchId={touchId}
          shareable={!onServer}
          onSave={save}
          onClose={() => setForm(null)}
        />
      )}
      {importing && (
        <ChromeImportDialog
          project={project}
          name={name}
          touchId={touchId}
          onClose={() => setImporting(false)}
        />
      )}
      <ConfirmDialog
        open={!!removing}
        title={
          removing?.mine
            ? tr("connected:removeTheLoginForSite", { site: removing.site })
            : tr("connected:stopUsingOwnerSLogin", { owner: removingOwner })
        }
        body={
          removing?.mine
            ? tr("connected:lpmForgetsItsPasswordScopeAgentsAlready", { scope: removing.belongs === "shared" ? tr("connected:forEveryProjectItSSharedWith") : "" })
            : tr("connected:nameSAgentsStopUsingItOwner", { name, owner: removingOwner })
        }
        confirmLabel={removing?.mine ? tr("connected:remove") : tr("connected:stopUsing")}
        variant="destructive"
        onCancel={() => setRemoving(null)}
        onConfirm={() => {
          if (removing) void remove(removing);
          setRemoving(null);
        }}
      />
    </section>
  );
}
