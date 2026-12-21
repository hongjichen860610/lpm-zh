import { i18n, useCoreText } from "../../i18n";
import { useEffect, useState, type ReactNode } from "react";
import { Grip } from "lucide-react";
import { RowMenu, type RowMenuItem } from "../connections/RowMenu";
import { StatusChip } from "../ui/StatusChip";
import { WayInRow } from "./WayInRow";
import { RouteChip } from "./RouteChip";
import { PRIMARY_BUTTON, QUIET_BUTTON, SECONDARY_BUTTON, type TileTone } from "./styles";
import { BrowserOpenURL } from "../../../bridge/runtime";
import { TAILSCALE_ADMIN_URL } from "../../tailnetStatus";
import type { Tailnet } from "../../hooks/useTailnetState";
import { useMachineWords } from "../settings/useMachineWords";
import { MACHINE } from "../../i18n/machineLabels";

interface RowView {
  tone: TileTone;
  badge?: string;
  subtitle: string;
  action?: ReactNode;
  menu: RowMenuItem[];
}

/** Built-in Tailscale as one of the ways in: a row that always says where it
 *  stands and offers the one next step, with a short setup panel under it.
 *  The same node serves phones and other machines; `audience` picks whose
 *  setup the copy walks through. */
export function BuiltInTailscaleRow({
  tailnet,
  hasApp,
  live,
  deviceOnTailscale,
  audience = "phones",
  setupBelow = false,
}: {
  tailnet: Tailnet;
  /** The Tailscale app runs on this machine, so built-in is optional. */
  hasApp: boolean;
  /** Remote control is up, so a connected node is a working way in. */
  live: boolean;
  /** A paired device has come in over Tailscale, so it knows the way. */
  deviceOnTailscale: boolean;
  audience?: "phones" | "machines";
  /** First-run steps further down the page set it up, so the row only says where it stands. */
  setupBelow?: boolean;
}) {
  const tr = useCoreText();
  const words = useMachineWords();
  const forMachines = audience === "machines";
  const { state: s, busy, failure, opened, setEnabled, signIn, signOut } = tailnet;
  const [setupOpen, setSetupOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  // A finished sign-in brings the node through "starting" once more on its
  // way to running: that is the sign-in completing, not setup starting over.
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    if (s.state === "needsLogin") setSignedIn(true);
    else if (s.state !== "starting") setSignedIn(false);
  }, [s.state]);
  const finishing = s.enabled && signedIn && s.state === "starting";

  // Past sign-in (connected, waiting for an admin, refused) the setup steps
  // have nothing left to offer.
  const pastSignIn =
    s.enabled &&
    (finishing || ["running", "needsApproval", "stopped", "error"].includes(s.state) || (s.state === "off" && !!s.error));
  useEffect(() => {
    if (pastSignIn) setSetupOpen(false);
  }, [pastSignIn]);

  const signingIn = s.enabled && s.state === "needsLogin";
  const resuming = signingIn && opened;
  const showSetup = s.available && !pastSignIn && (setupOpen || signingIn);
  // A connected machine keeps these to itself (see TailnetCommands).
  const turnOff: RowMenuItem[] = setEnabled ? [{ label: tr("connected:turnOff"), onClick: () => void setEnabled(false) }] : [];
  const signOutItem: RowMenuItem[] = signOut
    ? [{ label: tr("connected:signOut"), onClick: () => void signOut(), destructive: true }]
    : [];
  const adminButton = (
    <button onClick={() => BrowserOpenURL(TAILSCALE_ADMIN_URL)} className={SECONDARY_BUTTON}>
      {tr("connected:openAdminConsole")}
    </button>
  );

  const view = ((): RowView => {
    if (!s.available) {
      return { tone: "idle", subtitle: s.error ?? tr("connected:notAvailableOnThisComputer"), menu: [] };
    }
    if (!s.enabled) {
      return {
        tone: "idle",
        badge: hasApp ? undefined : tr("connected:recommended"),
        subtitle: hasApp
          ? tr("connected:optionalWhileTheTailscaleAppRunsHere")
          : forMachines
            ? tr("connected:reachYourOtherDeviceFromAnywhereYour", { device: MACHINE.plural })
            : tr("connected:reachDeviceFromAnywhereNoTailscaleApp", { device: words.thisMachine }),
        action: setupBelow ? (
          <StatusChip>{tr("connected:notSetUp")}</StatusChip>
        ) : (
          !showSetup && (
            <button onClick={() => setSetupOpen(true)} className={SECONDARY_BUTTON}>
              {tr("connected:setUp")}
            </button>
          )
        ),
        menu: [],
      };
    }
    if (finishing) return { tone: "idle", subtitle: tr("connected:finishingSignIn"), menu: [] };
    switch (s.state) {
      case "running":
        return {
          tone: s.error ? "warn" : "live",
          subtitle: s.error ?? ([s.account, s.ip].filter(Boolean).join(" · ") || tr("connected:connected")),
          action: !s.error && <RouteChip state={live ? "ready" : "off"} />,
          menu: [
            ...(s.ip ? [{ label: tr("connected:copyAddress"), onClick: () => void navigator.clipboard.writeText(s.ip ?? "") }] : []),
            ...turnOff,
            ...signOutItem,
          ],
        };
      case "needsLogin":
        return { tone: "warn", subtitle: tr("connected:waitingForYouToSignIn"), menu: [] };
      case "needsApproval":
        return {
          tone: "warn",
          subtitle: tr("connected:accountApproveDeviceInTheAdminConsole", { account: s.account ? `${s.account} · ` : "", device: s.deviceName || words.thisMachine }),
          action: adminButton,
          menu: [...turnOff, ...signOutItem],
        };
      case "stopped":
        return { tone: "problem", subtitle: s.error ?? tr("connected:blockedByYourTailscaleSettings"), action: adminButton, menu: turnOff };
      case "error":
        return retry(s.error);
      case "off":
        return s.error ? retry(s.error) : starting();
      default:
        return starting();
    }
  })();

  function retry(error: string | null): RowView {
    return {
      tone: "problem",
      subtitle: error ?? i18n.t("connected:couldnTConnectToTailscale"),
      action: (
        <button
          onClick={() => void (setEnabled ? setEnabled(true) : signIn())}
          disabled={busy !== null}
          className={SECONDARY_BUTTON}
        >
          {i18n.t("connected:tryAgainAlt")}
        </button>
      ),
      menu: turnOff,
    };
  }

  function starting(): RowView {
    return {
      tone: "idle",
      subtitle: i18n.t("connected:starting"),
      action: setEnabled && (
        <button onClick={() => void setEnabled(false)} disabled={busy !== null} className={QUIET_BUTTON}>
          {i18n.t("connected:cancel")}
        </button>
      ),
      menu: [],
    };
  }

  const notNow = () => {
    setSetupOpen(false);
    if (s.enabled) void setEnabled?.(false);
  };

  const copyLink = async () => {
    if (!s.authUrl) return;
    await navigator.clipboard.writeText(s.authUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const steps = [
    resuming
      ? tr("connected:finishSigningInToTailscaleInYour")
      : tr("connected:signInToTailscaleOnDeviceIt", { device: words.thisMachine }),
    ...(forMachines
      ? [
          tr("connected:onYourOtherDeviceTurnItOn", { device: MACHINE.plural }),
          tr("connected:devicesPairedBeforePickUpTheNew", { devices: MACHINE.Plural }),
        ]
      : [
          tr("connected:onYourPhoneSignInWithThe"),
          tr("connected:openLpmLinkOnceOnThisWi"),
        ]),
  ];

  return (
    <div data-settings-row={forMachines ? "connections.tailscale" : "mobile.tailscale"}>
      <WayInRow
        icon={<Grip size={16} />}
        title={tr("connected:builtIn")}
        badge={view.badge}
        subtitle={view.subtitle}
        tone={view.tone}
      >
        {view.action}
        {view.menu.length > 0 && <RowMenu items={view.menu} ariaLabel={tr("connected:builtInOptions")} />}
      </WayInRow>
      {showSetup && (
        <div className="px-4 pb-3.5 pl-16">
          <ol className="space-y-1.5">
            {steps.map((text, i) => (
              <li key={i} className="flex gap-2.5 text-[12px] leading-relaxed text-[var(--text-muted)]">
                <span className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-[var(--bg-active)] text-[10px] font-semibold tabular-nums text-[var(--text-secondary)]">
                  {i + 1}
                </span>
                <span>{text}</span>
              </li>
            ))}
          </ol>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button onClick={() => void signIn()} disabled={busy !== null} className={PRIMARY_BUTTON}>
              {busy === "signIn"
                ? tr("connected:openingTailscale")
                : resuming
                  ? tr("connected:openSignInPageAgain")
                  : tr("connected:signInWithTailscale")}
            </button>
            {resuming && s.authUrl && (
              <button onClick={() => void copyLink()} className={SECONDARY_BUTTON}>
                {copied ? tr("connected:copied") : tr("connected:copyLink")}
              </button>
            )}
            <button onClick={notNow} disabled={busy !== null} className={QUIET_BUTTON}>
              {tr("connected:notNow")}
            </button>
          </div>
        </div>
      )}
      {s.enabled && s.state === "running" && !deviceOnTailscale && (
        <p className="px-4 pb-3 pl-16 text-[11px] leading-relaxed text-[var(--text-muted)]">
          {forMachines
            ? tr("connected:turnItOnWithTheSameAccount", { device: MACHINE.plural })
            : tr("connected:phoneSignIn")}
        </p>
      )}
      {failure && (
        <p className="px-4 pb-3 pl-16 text-[11px] leading-relaxed text-[var(--accent-red-text)]">{failure}</p>
      )}
    </div>
  );
}
