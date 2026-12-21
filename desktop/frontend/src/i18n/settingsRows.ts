import { advancedRow } from "./advancedRows";
import type { SettingsSearchEntry } from "../settings-registry";
import en from "./locales/en/settings.json";
import zh from "./locales/zh-CN/settings.json";

const rowKeys: Record<string, keyof typeof zh.rows> = {
  "shortcut.tabSwitchNext": "shortcutTabSwitchNext",
  "shortcut.tabSwitchPrev": "shortcutTabSwitchPrev",
  "shortcut.paneFocusNext": "shortcutPaneFocusNext",
  "shortcut.paneFocusPrev": "shortcutPaneFocusPrev",
  "shortcut.renameProject": "shortcutRenameProject",
  "shortcut.duplicateProject": "shortcutDuplicateProject",
  "shortcut.pinProject": "shortcutPinProject",
  "shortcut.deleteProject": "shortcutDeleteProject",
  "shortcut.workStatusMenu": "shortcutWorkStatusMenu",
  "shortcut.dictate": "shortcutDictate",
  "shortcut.builtin.shortcuts": "shortcutShortcuts",
  "shortcut.builtin.palette": "shortcutPalette",
  "shortcut.builtin.jump-project": "shortcutJumpProject",
  "shortcut.builtin.sidebar": "shortcutSidebar",
  "shortcut.builtin.board": "shortcutBoard",
  "shortcut.builtin.config": "shortcutConfig",
  "shortcut.builtin.notes": "shortcutNotes",
  "shortcut.builtin.ports": "shortcutPorts",
  "shortcut.builtin.new-tab": "shortcutNewTab",
  "shortcut.builtin.close-tab": "shortcutCloseTab",
  "shortcut.builtin.archive-agent": "shortcutArchiveAgent",
  "shortcut.builtin.agent-view": "shortcutAgentView",
  "shortcut.builtin.collapse-chat": "shortcutCollapseChat",
  "shortcut.builtin.mini-view": "shortcutMiniView",
  "shortcut.builtin.split-right": "shortcutSplitRight",
  "shortcut.builtin.split-down": "shortcutSplitDown",
  "shortcut.builtin.search": "shortcutSearch",
  "shortcut.builtin.zoom": "shortcutZoom",
  "shortcut.builtin.skills": "shortcutSkills",
  "shortcut.builtin.memory": "shortcutMemory",
  "shortcut.builtin.automations": "shortcutAutomations",
  "shortcut.builtin.commands": "shortcutCommands",
  "shortcut.builtin.review": "shortcutReview",
  "shortcut.builtin.files": "shortcutFiles",
  "shortcut.builtin.go-to-file": "shortcutGoToFile",
  "shortcut.builtin.search-files": "shortcutSearchFiles",
  "shortcut.builtin.save": "shortcutSave",
  "shortcut.builtin.preview": "shortcutPreview",
  "shortcut.builtin.step-files": "shortcutStepFiles",
  "shortcut.builtin.reveal": "shortcutReveal",
  "shortcut.builtin.copy-path": "shortcutCopyPath",
  "shortcut.builtin.toggle-input": "shortcutToggleInput",
  "shortcut.builtin.newline": "shortcutNewline",
  "shortcut.builtin.send-in-place": "shortcutSendInPlace",
  "shortcut.builtin.send-later": "shortcutSendLater",
  "shortcut.builtin.send-when-done": "shortcutSendWhenDone",
  "shortcut.builtin.agent-mode": "shortcutAgentMode",
  "shortcut.builtin.recall": "shortcutRecall",
  "shortcut.builtin.back-to-terminal": "shortcutBackToTerminal",
  "shortcut.builtin.read": "shortcutRead",
  "shortcut.builtin.pause": "shortcutPause",
  "shortcut.builtin.stop": "shortcutStop",
  "git.pullStrategy": "gitPullStrategy",
  "git.pullAutostash": "gitPullAutostash",
  "git.pushMode": "gitPushMode",
  "git.pushTags": "gitPushTags",
  "git.skipHooks": "gitSkipHooks",
  "git.fetchOptions": "gitFetchOptions",
  "git.aiModel": "gitAiModel",
  "git.autoCommitMessage": "gitAutoCommitMessage",
  "git.autoPrDescription": "gitAutoPrDescription",
  "ai.commitInstructions": "aiCommitInstructions",
  "ai.prInstructions": "aiPrInstructions",
  "ai.branchInstructions": "aiBranchInstructions",
};

export function generalRow(id?: string) {
  if (!id) return;
  if (id.startsWith("general.")) {
    const key = id.slice("general.".length);
    if (Object.hasOwn(zh.rows, key)) return key as keyof typeof zh.rows;
  }
  return rowKeys[id];
}

export function localizedEntry(entry: SettingsSearchEntry, chinese: boolean): SettingsSearchEntry {
  if (entry.kind !== "row") return entry;
  const key = generalRow(entry.id);
  const tab = zh.tabs[entry.tab];
  const original = [entry.label, entry.description ?? "", ...(entry.keywords ?? [])];
  const translated = key ? zh.rows[key] : advancedRow(entry.id);
  const keywords = [...new Set([...original, tab, translated?.label, translated?.hint].filter((s): s is string => !!s))];
  return {
    ...entry,
    ...(chinese && translated ? { label: translated.label, description: translated.hint } : {}),
    keywords,
  };
}

export function settingsPage(title: string, chinese: boolean) {
  if (!chinese) return title;
  const key = (Object.keys(en.tabs) as (keyof typeof en.tabs)[]).find((k) => en.tabs[k] === title);
  return key ? zh.tabs[key] : title;
}
