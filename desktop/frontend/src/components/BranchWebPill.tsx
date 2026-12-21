import { useCoreText } from "../i18n";
import type { MouseEvent } from "react";
import { BrowserOpenURL } from "../../bridge/runtime";
import type { BranchWeb } from "../branchWeb";
import { forgeWords } from "../gitForge";
import { prLook } from "../prLook";
import { branchKeyLabel } from "./branchKeys";
import { GitHubMarkIcon, GitLabMarkIcon } from "./icons";

const HALF = "flex items-center gap-1 px-1.5 text-[11px] tabular-nums transition-colors";
const LIVE = "hover:bg-[var(--bg-active)] hover:text-[var(--text-primary)]";

// A branch row's way to GitHub: its pull request first when it has one, then
// the branch.
export function BranchWebPill({ web }: { web: BranchWeb }) {
  const tr = useCoreText();
  const words = forgeWords(web.kind);
  const Mark = web.kind === "gitlab" ? GitLabMarkIcon : GitHubMarkIcon;
  const open = (url: string | null) => (e: MouseEvent) => {
    e.stopPropagation();
    if (url) BrowserOpenURL(url);
  };
  const branchTitle = web.branchUrl
    ? tr("git:openRemote", { branch: web.remoteName, site: words.site, shortcut: branchKeyLabel("openBranch") })
    : web.missing === "gone"
      ? tr("git:remoteDeleted", { branch: web.remoteName, site: words.site })
      : tr("git:unpublished", { site: words.site });
  const pr = web.pr;
  const look = pr && prLook(pr);
  const prTitle =
    pr &&
    look &&
    tr("git:requestTitle", { state: tr("git:prStateLabel." + look.label.toLowerCase()), noun: tr(words.kind === "gitlab" ? "git:mrnoun" : "git:prnoun"), ref: words.ref(pr.number), title: pr.title }) +
      (pr.others.length > 0 ? tr("git:also", { refs: pr.others.map(words.ref).join(", ") }) : "") +
      tr("git:openSite", { site: words.site, shortcut: branchKeyLabel("openPr") });

  return (
    <span className="mr-1 flex h-5 items-stretch overflow-hidden rounded-md border border-[var(--border)]">
      {pr && look && (
        <button
          type="button"
          title={prTitle ?? undefined}
          aria-label={prTitle ?? undefined}
          onClick={open(pr.url)}
          className={`${HALF} border-r border-[var(--border)] text-[var(--text-secondary)] ${LIVE}`}
        >
          <look.Icon size={11} style={{ color: look.color }} />
          {words.ref(pr.number)}
        </button>
      )}
      <button
        type="button"
        title={branchTitle}
        aria-label={branchTitle}
        aria-disabled={!web.branchUrl}
        onClick={open(web.branchUrl)}
        className={`${HALF} text-[var(--text-muted)] ${web.branchUrl ? LIVE : "cursor-default opacity-40"}`}
      >
        <Mark size={13} />
      </button>
    </span>
  );
}
