import { i18n } from "../i18n";
import { resolveHotkey, type HotkeyId } from "../hotkeys";
import { chordLabel, type Chord } from "../keys";
import { enterHint } from "../shortcutHints";
import { parseShortcut } from "../shortcutParse";

export type TipSegment = string | { kbd: string };

export interface AppTip {
  id: string;
  segments: TipSegment[];
  // The lesson that shows it at work, offered on the tip's card.
  lesson?: string;
}

const cmd = (key: string, mods: Omit<Chord, "key"> = {}) => ({ kbd: chordLabel({ key, meta: true, ...mods }) });
const enter = (mods: Omit<Chord, "key"> = {}) => ({ kbd: enterHint(mods) });

function hotkey(id: HotkeyId) {
  const parsed = parseShortcut(resolveHotkey(undefined, id));
  return { kbd: parsed ? chordLabel(parsed) : "" };
}

export const APP_TIPS: AppTip[] = [
  { id: "newline", get segments() { return [i18n.t("advanced:tip_press"), enter({ shift: true }), i18n.t("advanced:tip_newline")]; }, lesson: "CeCJYMt6c_c" },
  {
    id: "mention",
    get segments() { return [i18n.t("advanced:tip_type"), { kbd: "@" }, i18n.t("advanced:tip_mention")]; },
    lesson: "CeCJYMt6c_c",
  },
  { id: "new-terminal", get segments() { return [i18n.t("advanced:tip_press"), cmd("t"), i18n.t("advanced:tip_terminal")]; } },
  { id: "cycle-tabs", get segments() { return [i18n.t("advanced:tip_press"), hotkey("tabSwitchPrev"), " / ", hotkey("tabSwitchNext"), i18n.t("advanced:tip_cycle")]; } },
  {
    id: "review-diff",
    get segments() { return [i18n.t("advanced:tip_press"), cmd("r", { shift: true }), i18n.t("advanced:tip_review")]; },
    lesson: "052osNYl05U",
  },
  { id: "bulk-duplicate", get segments() { return [i18n.t("advanced:tip_duplicate")]; }, lesson: "CIg-rOI1rR4" },
];

// A per-mount shuffle keeps the first tip from always being the same one.
export function shuffledTips<T>(tips: readonly T[], seed: number): T[] {
  const out = tips.slice();
  for (let i = out.length - 1; i > 0; i--) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    const j = seed % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
