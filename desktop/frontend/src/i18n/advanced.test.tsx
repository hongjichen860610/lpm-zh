// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { APP_TIPS } from "../components/appTips";
import { NotificationChannelsTable } from "../components/settings/NotificationChannelsTable";
import { buildSearchEntries, matchSettings, rowProps } from "../settings-registry";
import { i18n, languageKey, setLanguage } from "./index";
import { localizedEntry } from "./settingsRows";

afterEach(() => {
  setLanguage("system");
  localStorage.removeItem(languageKey);
});

it("keeps advanced settings searchable by either language and respects live descriptions", () => {
  setLanguage("zh-CN");
  const entries = buildSearchEntries({ experimentalTTS: true }).map((e) => localizedEntry(e, true));
  for (const term of ["Font size", "字号"]) {
    expect(matchSettings(entries, term).map((entry) => entry.id)).toContain("terminal.fontSize");
  }
  expect(rowProps("backup.export").label).toBe("导出配置");
  expect(rowProps("tts.engine", { description: "Kokoro · Mac-01" }).description).toBe("Kokoro · Mac-01");
  setLanguage("en");
  expect(rowProps("backup.export").label).toBe("Export config");
});

it("translates notification labels and writes the original event and channel IDs", async () => {
  const el = document.createElement("div");
  const root = createRoot(el);
  const update = vi.fn();
  try {
    setLanguage("en");
    await act(async () => root.render(<NotificationChannelsTable settings={{ theme: "dark", doubleClickToToggle: false }} update={update} />));
    expect(el.textContent).toContain("Agent needs you");
    await act(async () => setLanguage("zh-CN"));
    expect(el.textContent).not.toContain("channel_");
    const sound = el.querySelector<HTMLInputElement>('[aria-label="Agent 需要你处理: 声音"]');
    expect(sound?.checked).toBe(true);
    await act(async () => sound?.click());
    expect(update).toHaveBeenCalledWith({ notificationChannels: { agentWaiting: { sound: false } } });
  } finally {
    await act(async () => root.unmount());
  }
});

it("switches tips without translating keycaps and keeps backups explicit", () => {
  const keys = () => APP_TIPS.flatMap((tip) => tip.segments.filter((v) => typeof v !== "string"));
  setLanguage("en");
  const before = keys();
  setLanguage("zh-CN");
  expect(keys()).toEqual(before);
  expect(APP_TIPS.find((tip) => tip.id === "new-terminal")?.segments).toContain(" 新建终端标签页");
  expect(i18n.t("advanced:importFailedError", { error: "read /tmp/A&B" })).toBe("导入失败：read /tmp/A&B");
  expect(i18n.t("advanced:unit_d", { count: 2 })).toBe("天");
});
