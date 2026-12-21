// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { LanguageRow } from "../components/settings/LanguageRow";
import { buildSearchEntries, matchSettings } from "../settings-registry";
import { i18n, languageKey, preferenceOf, resolveLanguage, setLanguage } from "./index";
import en from "./locales/en/settings.json";
import zh from "./locales/zh-CN/settings.json";

afterEach(() => {
  vi.restoreAllMocks();
  setLanguage("system");
  localStorage.removeItem(languageKey);
});

it.each(["zh-CN", "zh_Hans_CN", "zh-Hans", "zh-SG"])("recognizes %s", (locale) => {
  expect(resolveLanguage("system", locale)).toBe("zh-CN");
});
it.each(["zh-Hant-CN", "zh-TW", "fr", "invalid!"])("falls back for %s", (locale) => {
  expect(resolveLanguage("system", locale)).toBe("en");
});

it("switches live, persists the preference, and follows other windows", async () => {
  const el = document.createElement("div");
  const root = createRoot(el);
  try {
    await act(async () => root.render(<LanguageRow />));
    const select = el.querySelector("select")!;
    expect(select.value).toBe("system");
    await act(async () => {
      select.value = "zh-CN";
      select.dispatchEvent(new Event("change", { bubbles: true }));
    });
    expect(el.textContent).toContain("显示语言");
    expect(document.documentElement.lang).toBe("zh-CN");
    expect(localStorage.getItem(languageKey)).toBe("zh-CN");
    await act(async () => {
      localStorage.setItem(languageKey, "en");
      window.dispatchEvent(new StorageEvent("storage", { key: languageKey }));
    });
    expect(select.value).toBe("en");
    expect(el.textContent).toContain("Display language");
    await act(async () => setLanguage("system"));
    expect(select.value).toBe("system");
  } finally {
    await act(async () => root.unmount());
  }
});

it("restores persisted language on fresh initialization", async () => {
  localStorage.setItem(languageKey, "zh-CN");
  vi.resetModules();
  const fresh = await import("./index");
  expect(fresh.i18n.language).toBe("zh-CN");
  expect(preferenceOf("unknown")).toBe("system");
});

it("keeps the dictionaries aligned and falls back to English for missing keys", () => {
  expect(Object.keys(zh).sort()).toEqual(Object.keys(en).sort());
  const copy = i18n.cloneInstance({ forkResourceStore: true, lng: "zh-CN", initAsync: false });
  copy.addResource("en", "settings", "testOnly", "Fallback");
  expect(copy.t("testOnly")).toBe("Fallback");
});

it("keeps manual choices independent of the system", () => {
  vi.spyOn(navigator, "language", "get").mockReturnValue("zh-CN");
  window.dispatchEvent(new Event("languagechange"));
  expect(i18n.language).toBe("zh-CN");
  setLanguage("en");
  window.dispatchEvent(new Event("languagechange"));
  expect(i18n.language).toBe("en");
});

it.each(["显示语言", "简体中文", "English", "display language"])("finds %s", (query) => {
  const entries = buildSearchEntries({ experimentalTTS: false });
  expect(matchSettings(entries, query).map((row) => row.id)).toContain("general.language");
});
