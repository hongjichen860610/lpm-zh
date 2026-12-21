import { i18n, useCoreText } from "../../i18n";
import { useState } from "react";
import { TriangleAlert } from "lucide-react";
import { AgentBrowserAct } from "../../../bridge/commands";
import { copiesWord } from "../../projectArchive";
import type {
  AgentBrowserAction,
  AgentBrowserInfo,
  AgentBrowserMode,
} from "../../sites";
import { toast } from "../../notifications/toast";
import { BTN_SECONDARY_SM } from "../ui/buttons";
import { CARD_CLASS } from "../ui/fields";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import { StatusChip, type StatusTone } from "../ui/StatusChip";
import { BrowserModeOption } from "./BrowserModeOption";
import { SitesSectionTitle } from "./SitesSectionTitle";

// What the browser is doing, as a chip, and what that means beside it.
function runningLine(info: AgentBrowserInfo): {
  tone: StatusTone;
  state: string;
  detail: string;
} {
  if (info.mode === "my-chrome") {
    if (!info.myChrome?.connected)
      return {
        tone: "attention",
        state: i18n.t("workspace:disconnected"),
        detail: i18n.t("workspace:browserExtension"),
      };
    return {
      tone: "success",
      state: i18n.t("workspace:connected"),
      detail: i18n.t("workspace:browserWindow", { browser: info.myChrome.browser || "Chrome" }),
    };
  }
  if (!info.running)
    return {
      tone: "neutral",
      state: i18n.t("workspace:closed"),
      detail: i18n.t("workspace:opensLater"),
    };
  const agents = i18n.t("workspace:connectedAgents", { count: info.connected ?? 0 });
  if (info.keptOpen)
    return {
      tone: "success",
      state: i18n.t("workspace:browserOpen"),
      detail: i18n.t("workspace:stays", { agents }),
    };
  return {
    tone: "success",
    state: i18n.t("workspace:browserRunning"),
    detail: i18n.t("workspace:idle", { agents }),
  };
}

// Which browser the project's agents use, and what it's doing now.
export function AgentBrowserSection({
  project,
  name,
  family,
  info,
  onServer = false,
  onChanged,
}: {
  project: string;
  /** The project, as the sidebar names it. */
  name: string;
  family: string[];
  info: AgentBrowserInfo;
  /** A paired server's project, whose browser can't be the person's own Chrome. */
  onServer?: boolean;
  onChanged: () => void;
}) {
  const tr = useCoreText();
  const [busy, setBusy] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [extension, setExtension] = useState("");
  const mode = info.mode ?? "lpm";
  const line = runningLine(info);

  const act = async (action: AgentBrowserAction, next?: AgentBrowserMode) => {
    setBusy(true);
    try {
      const reply = await AgentBrowserAct(project, action, next);
      if (action === "extension") setExtension(reply.myChrome?.extension ?? "");
      if (action === "clear") toast.success(tr("workspace:browserCleared", { name }));
    } catch (err) {
      toast.error(i18n.t("workspace:browserFail"), {
        description: String(err),
      });
    } finally {
      setBusy(false);
      onChanged();
    }
  };

  return (
    <section className="flex flex-col gap-3">
      <SitesSectionTitle title={tr("workspace:whichBrowser")} />
      {!info.ok && (
        <p className="text-[12px] text-[var(--accent-red)]">{info.error}</p>
      )}
      <div className="flex flex-wrap gap-2.5">
        <BrowserModeOption
          title={tr("workspace:agentBrowser")}
          badge={tr("workspace:recommended")}
          picked={mode === "lpm"}
          disabled={busy}
          onPick={() => void act("use", "lpm")}
        >
          <span className="text-[12px] leading-snug text-[var(--text-muted)]">
            {tr("workspace:isolatedChrome", { name })}
          </span>
        </BrowserModeOption>
        {!onServer && (
          <BrowserModeOption
            title={tr("workspace:myChrome")}
            picked={mode === "my-chrome"}
            disabled={busy}
            onPick={() => void act("use", "my-chrome")}
          >
            <span className="text-[12px] leading-snug text-[var(--text-muted)]">
              {tr("workspace:yourChrome")}
            </span>
            {mode === "my-chrome" && (
              <span className="mt-1 flex gap-1.5 text-[11.5px] leading-snug text-[var(--accent-amber)]">
                <TriangleAlert size={13} className="mt-px shrink-0" />
                {tr("workspace:browserRisk")}
              </span>
            )}
          </BrowserModeOption>
        )}
      </div>
      <div
        className={`${CARD_CLASS} flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2.5`}
      >
        <div className="flex min-w-0 flex-[1_1_16rem] flex-col gap-0.5">
          <span className="text-[12px] text-[var(--text-secondary)]">
            {mode === "lpm"
              ? family.length
                ? tr("workspace:sharedProfile", { name, copies: copiesWord(family.length) })
                : tr("workspace:profile", { name })
              : i18n.t("workspace:yourProfile")}
          </span>
          <span className="flex min-w-0 items-start gap-1.5 text-[12px] leading-[18px] text-[var(--text-muted)]">
            <StatusChip tone={line.tone} dot>
              {line.state}
            </StatusChip>
            <span className="min-w-0">{line.detail}</span>
          </span>
        </div>
        {mode === "lpm" ? (
          <>
            {!info.noScreen && (
              <button
                type="button"
                className={BTN_SECONDARY_SM}
                disabled={busy}
                onClick={() => void act("open")}
              >
                {tr("workspace:openBrowser")}
              </button>
            )}
            {info.running && (
              <button
                type="button"
                className={BTN_SECONDARY_SM}
                disabled={busy}
                onClick={() => void act("stop")}
              >
                {tr("workspace:close")}
              </button>
            )}
            <button
              type="button"
              className={BTN_SECONDARY_SM}
              disabled={busy}
              onClick={() => setClearing(true)}
            >
              {tr("workspace:clearBrowser")}
            </button>
          </>
        ) : (
          !info.myChrome?.connected && (
            <button
              type="button"
              className={BTN_SECONDARY_SM}
              disabled={busy}
              onClick={() => void act("extension")}
            >
              {tr("workspace:setupExtension")}
            </button>
          )
        )}
      </div>
      {extension && mode === "my-chrome" && (
        <p className="text-[12px] leading-relaxed text-[var(--text-muted)]">
          {tr("workspace:extensionSetup")}{" "}
          <span className="select-text break-all font-mono text-[11.5px] text-[var(--text-secondary)]">
            {extension}
          </span>
        </p>
      )}
      <ConfirmDialog
        open={clearing}
        title={tr("workspace:clearQuestion", { name })}
        body={tr("workspace:clearWarning", { name })}
        confirmLabel={tr("workspace:clearBrowser")}
        variant="destructive"
        onCancel={() => setClearing(false)}
        onConfirm={() => {
          setClearing(false);
          void act("clear");
        }}
      />
    </section>
  );
}
