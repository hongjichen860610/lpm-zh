import { i18n } from "./index";
import en from "./locales/en/workflow.json";

const hints = [
  "shortcutAddMac", "shortcutAddCtrl", "shortcutSystem", "shortcutApp",
  "shortcutTerminalCtrl", "shortcutTerminalShift", "shortcutTerminal", "shortcutOS",
] as const;

export function shortcutHint(text: string) {
  for (const key of hints) {
    const template = en[key];
    if (template === text) return i18n.t("workflow:" + key);
    if (!template.startsWith("{{keys}}")) continue;
    const suffix = template.slice("{{keys}}".length);
    if (text.endsWith(suffix)) return i18n.t("workflow:" + key, { keys: text.slice(0, -suffix.length) });
  }
  return text;
}
