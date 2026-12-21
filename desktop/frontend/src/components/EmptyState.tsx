import { useCoreText } from "../i18n";
import { useFirstRunFolderDrop } from "../hooks/useFirstRunFolderDrop";
import { useRecentFolders } from "../hooks/useRecentFolders";
import { useAppStore } from "../store/app";
import { CloudBranchIcon, FolderIcon, ServerIcon } from "./icons";
import { LaptopIcon } from "./connections/LaptopIcon";
import { ClipboardCloneCard } from "./ClipboardCloneCard";
import { FirstRunSuggestions } from "./FirstRunSuggestions";

export function EmptyState() {
  const tr = useCoreText();
  return (
    <div className="flex h-full items-center justify-center">
      <div className="text-center">
        <p className="text-lg font-semibold text-[var(--text-primary)]">
          {tr("home:select")}
        </p>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          {tr("home:choose")}
        </p>
      </div>
    </div>
  );
}

const WAY_IN =
  "inline-flex items-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-2 text-[13px] font-medium shadow-sm transition-all active:opacity-75";

const WAY_IN_LINK =
  "inline-flex items-center gap-2 rounded-md px-2.5 py-1.5 text-[13px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]";

export function EmptyStateNoProjects() {
  const tr = useCoreText();
  const pick = useAppStore((s) => s.pickAddProjectKind);
  const connectComputer = useAppStore((s) => s.connectComputer);
  const addProject = useAppStore((s) => s.addProject);
  const dragging = useFirstRunFolderDrop();
  const recent = useRecentFolders();
  const suggesting = recent.status === "scanning" || recent.folders.length > 0;
  return (
    <div className="relative h-full">
      {dragging && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 z-10 flex items-end justify-center rounded-2xl border-2 border-dashed border-[var(--accent-green)] bg-[color-mix(in_srgb,var(--accent-green)_6%,transparent)] pb-8"
        >
          <span className="rounded-full bg-[var(--accent-green)] px-3 py-1 text-[12px] font-medium text-[var(--bg-primary)] shadow-sm">
            {tr("home:drop")}
          </span>
        </div>
      )}
      <div className="flex h-full overflow-y-auto px-6">
        <div className="m-auto flex max-w-xl flex-col items-center pb-[max(2rem,4vh)] pt-8 text-center">
          <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)] shadow-sm">
            <svg width="38" height="38" viewBox="7 7 23 23" fill="none" aria-hidden="true">
              <circle cx="13" cy="13" r="5" fill="var(--accent-green)" />
              <circle cx="24" cy="16" r="4.5" fill="var(--text-primary)" opacity="0.85" />
              <circle cx="15" cy="24" r="4.5" fill="var(--text-primary)" opacity="0.55" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
            {tr("home:welcome")}
          </h2>
          <p className="mt-2 max-w-md text-balance text-sm leading-relaxed text-[var(--text-secondary)]">
            {tr("home:intro")}
          </p>
          <ClipboardCloneCard className={`mt-6 w-full ${suggesting ? "max-w-[500px]" : "max-w-md"}`} />
          {suggesting && (
            <>
              <FirstRunSuggestions
                className="mt-6 max-w-[500px]"
                folders={recent.folders}
                scanning={recent.status === "scanning"}
              />
              <div className="mt-5 flex w-full max-w-[500px] items-center gap-3 text-[11.5px] text-[var(--text-muted)] before:h-px before:flex-1 before:bg-[var(--border)] before:content-[''] after:h-px after:flex-1 after:bg-[var(--border)] after:content-['']">
                {tr("services:or")}
              </div>
            </>
          )}
          <div className={`${suggesting ? "mt-4" : "mt-6"} flex flex-wrap justify-center gap-2`}>
            <button
              onClick={() => void pick("local")}
              className={`${WAY_IN} ${
                suggesting
                  ? "border border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
                  : "bg-[var(--text-primary)] text-[var(--bg-primary)] hover:opacity-85"
              }`}
            >
              <span className={suggesting ? "flex text-[#facc15]" : "flex"}>
                <FolderIcon size={15} />
              </span>
              {tr("home:open")}
            </button>
            <button
              onClick={() => void pick("clone")}
              className={`${WAY_IN} border border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]`}
            >
              <CloudBranchIcon size={15} />
              {tr("home:clone")}
            </button>
          </div>
          <p className="mt-3 text-[12px] text-[var(--text-muted)]">{tr("home:drag")}</p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 border-t border-[var(--border)] pt-4">
            <button onClick={connectComputer} className={WAY_IN_LINK}>
              <LaptopIcon size={14} />
              {tr("home:connect")}
            </button>
            <button onClick={addProject} className={WAY_IN_LINK}>
              <ServerIcon />
              {tr("home:more")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
