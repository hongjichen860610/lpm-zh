import { i18n } from "../i18n";
import type { RemoteTone } from "../remoteStatus";

export interface ReachInput {
  enabled: boolean;
  running: boolean;
  bindError: string | null;
  /** The Tailscale app's address on this machine, when the app runs here. */
  tailscaleHost: string | null;
  /** Whether that address goes into pairing codes. */
  tailscale: boolean;
  builtInRunning: boolean;
  /** A paired device has come in over Tailscale before. */
  deviceUsedTailscale: boolean;
}

/** Whether a phone off the local network can reach this machine. */
export function canReachAway(r: ReachInput): boolean {
  return (r.tailscale && !!r.tailscaleHost) || r.builtInRunning;
}

/** A Tailscale address (100.64.0.0/10 or a MagicDNS name): reachable from any
 *  network the phone is on, unlike a home network address. */
export function isTailscaleAddress(host: string): boolean {
  const h = host.trim().toLowerCase();
  if (h.endsWith(".ts.net") || h.endsWith(".ts.net.")) return true;
  const parts = h.split(".").map(Number);
  return parts.length === 4 && parts.every(Number.isInteger) && parts[0] === 100 && parts[1] >= 64 && parts[1] <= 127;
}

/** The one sentence under "Remote control": can a phone get in, and from where. */
export function reachHeadline(r: ReachInput, thisMachine: string): { tone: RemoteTone; label: string } {
  if (!r.enabled) return { tone: "off", label: i18n.t("interface:offPairedPhonesCanTConnect") };
  if (r.running) {
    if (!canReachAway(r)) return { tone: "starting", label: i18n.t("interface:onWorksOnThisNetworkOnly") };
    return r.deviceUsedTailscale
      ? { tone: "live", label: i18n.t("interface:onYourDevicesReachDeviceFromAnywhere", { device: thisMachine }) }
      : { tone: "live", label: i18n.t("interface:onWorksAnywhereOnceYourPhoneIs") };
  }
  if (r.bindError?.trim()) return { tone: "problem", label: i18n.t("interface:canTStart") };
  return { tone: "starting", label: i18n.t("interface:starting") };
}

export type KeepAwakeStatus = "unsupported" | "off" | "paused" | "failed" | "awake" | "battery";

/** Whether lpm's login helper can open lpm here for a phone, and whether it's on. */
export interface OpenFromPhone {
  supported: boolean;
  on: boolean;
}

/** What the keep-awake row says under its switch. */
export function keepAwakeText(status: KeepAwakeStatus, thisMachine: string): string {
  switch (status) {
    case "unsupported":
      return i18n.t("interface:notAvailableOnThisComputer");
    case "paused":
      return i18n.t("interface:startsWhenRemoteControlOrAllowControl");
    case "failed":
      return i18n.t("interface:couldnTKeepDeviceAwakeTurnIt", { device: thisMachine });
    case "awake":
      return i18n.t("interface:awakePluggedInSoDeviceWonT", { device: thisMachine });
    case "battery":
      return i18n.t("interface:onBatteryDeviceCanSleepUntilIt", { device: thisMachine });
    default:
      return i18n.t("interface:whileRemoteControlOrAllowControlIs");
  }
}
