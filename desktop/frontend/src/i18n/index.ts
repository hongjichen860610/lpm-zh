import interfaceEn from "./locales/en/interface.json";
import interfaceZh from "./locales/zh-CN/interface.json";
import connectedEn from "./locales/en/connected.json";
import connectedZh from "./locales/zh-CN/connected.json";
import workspaceEn from "./locales/en/workspace.json";
import workspaceZh from "./locales/zh-CN/workspace.json";
import advancedEn from "./locales/en/advanced.json";
import advancedZh from "./locales/zh-CN/advanced.json";
import workflowEn from "./locales/en/workflow.json";
import workflowZh from "./locales/zh-CN/workflow.json";
import gitEn from "./locales/en/git.json";
import gitZh from "./locales/zh-CN/git.json";
import terminalEn from "./locales/en/terminal.json";
import terminalZh from "./locales/zh-CN/terminal.json";
import servicesEn from "./locales/en/services.json";
import servicesZh from "./locales/zh-CN/services.json";
import agentsEn from "./locales/en/agents.json";
import agentsZh from "./locales/zh-CN/agents.json";
import projectsEn from "./locales/en/projects.json";
import projectsZh from "./locales/zh-CN/projects.json";
import homeEn from "./locales/en/home.json";
import homeZh from "./locales/zh-CN/home.json";
import navigationEn from "./locales/en/navigation.json";
import navigationZh from "./locales/zh-CN/navigation.json";
import commonEn from "./locales/en/common.json";
import commonZh from "./locales/zh-CN/common.json";
import { createInstance } from "i18next";
import { useSyncExternalStore } from "react";
import { useTranslation } from "react-i18next";
import en from "./locales/en/settings.json";
import zh from "./locales/zh-CN/settings.json";

export const languageKey = "lpm-zh.displayLanguage";
type Preference = "system" | "en" | "zh-CN";

export function preferenceOf(value: unknown): Preference {
  return value === "en" || value === "zh-CN" ? value : "system";
}

export function resolveLanguage(value: Preference, locale: string): "en" | "zh-CN" {
  if (value !== "system") return value;
  try {
    const { language, script, region } = new Intl.Locale(locale.replaceAll("_", "-"));
    return language === "zh" && (script ? script === "Hans" : region === "CN" || region === "SG")
      ? "zh-CN" : "en";
  } catch {
    return "en";
  }
}

function readPreference(): Preference {
  try {
    const saved = localStorage.getItem(languageKey);
    if (saved === null && import.meta.env.VITE_LPM_ZH_PERSONAL === "1") return "zh-CN";
    return preferenceOf(saved);
  } catch {
    return "system";
  }
}

let preference = readPreference();
const listeners = new Set<() => void>();
const current = () => resolveLanguage(preference, globalThis.navigator?.language ?? "en");
export const i18n = createInstance();
void i18n.init({
  resources: {
    en: { common: commonEn, settings: en, agents: agentsEn, home: homeEn, projects: projectsEn, navigation: navigationEn, services: servicesEn, terminal: terminalEn, git: gitEn, workflow: workflowEn, advanced: advancedEn, interface: interfaceEn, connected: connectedEn, workspace: workspaceEn },
    "zh-CN": { common: commonZh, settings: zh, agents: agentsZh, home: homeZh, projects: projectsZh, navigation: navigationZh, services: servicesZh, terminal: terminalZh, git: gitZh, workflow: workflowZh, advanced: advancedZh, interface: interfaceZh, connected: connectedZh, workspace: workspaceZh },
  },
  lng: current(),
  load: "currentOnly",
  fallbackLng: "en",
  defaultNS: "settings",
  initAsync: false,
  returnEmptyString: false,
  interpolation: { escapeValue: false },
});

function apply(value: Preference) {
  preference = value;
  const lang = current();
  if (typeof document !== "undefined") document.documentElement.lang = lang;
  if (lang !== i18n.language) void i18n.changeLanguage(lang);
  listeners.forEach((notify) => notify());
}

export function setLanguage(value: Preference) {
  try {
    localStorage.setItem(languageKey, value);
  } catch {
    // A restricted webview can still change language for this session.
  }
  apply(value);
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => { listeners.delete(notify); };
}

export function useLanguagePreference() {
  return useSyncExternalStore(subscribe, () => preference, () => preference);
}

export function useCoreText() {
  return useTranslation("common", { i18n }).t;
}

export function useSettingsText() {
  return useTranslation("settings", { i18n }).t;
}

if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
  apply(preference);
  window.addEventListener("languagechange", () => apply(preference));
  window.addEventListener("storage", (event) => {
    if (event.key === languageKey || event.key === null) apply(readPreference());
  });
}

const effortKeys = new Set(["auto", "low", "medium", "high", "xhigh", "max"]);

// Keep provider-specific labels and English abbreviations intact.
export function effortText(value: string, label: string) {
  return i18n.language === "zh-CN" && effortKeys.has(value)
    ? i18n.t("agents:" + value) : label;
}
