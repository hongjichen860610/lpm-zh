// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { AutomationsPlaceholder } from "../components/AutomationsPlaceholder";
import { StatsPeriodPicker } from "../components/stats/StatsPeriodPicker";
import { formatRunningFor, jobResultLabel } from "../jobsFormat";
import { archiveSummary, copiesWord } from "../projectArchive";
import { buildSearchEntries, matchSettings } from "../settings-registry";
import { i18n, languageKey, setLanguage } from "./index";
import { jobOption, jobText } from "./jobText";
import { localizedEntry } from "./settingsRows";
import { shortcutHint } from "./shortcutHint";

afterEach(() => {
  setLanguage("system");
  localStorage.removeItem(languageKey);
});

it("switches visible automation and stats controls without changing actions", async () => {
  const el = document.createElement("div");
  const root = createRoot(el);
  const create = vi.fn();
  const pick = vi.fn();
  try {
    setLanguage("en");
    await act(async () => root.render(<>
      <AutomationsPlaceholder error={null} loading={false} scoped onRetry={vi.fn()} onNewJob={create} />
      <StatsPeriodPicker days={1} onChange={pick} />
    </>));
    expect(el.textContent).toContain("New automation");
    await act(async () => setLanguage("zh-CN"));
    expect(el.textContent).toContain("新建自动化");
    const buttons = Array.from(el.querySelectorAll("button"));
    buttons.find((b) => b.textContent?.includes("新建自动化"))?.click();
    buttons.find((b) => b.textContent === "7 天")?.click();
    expect(create).toHaveBeenCalledOnce();
    expect(pick).toHaveBeenCalledWith(7);
  } finally {
    await act(async () => root.unmount());
  }
});

it("preserves event values, unknown errors and copy names", () => {
  setLanguage("zh-CN");
  expect(jobOption({ value: "ciFailed", label: "CI fails" })).toEqual({ value: "ciFailed", label: "CI 失败" });
  expect(jobText("Pick a valid time.")).toBe("请选择有效时间。");
  expect(jobText("exit code 2")).toBe("exit code 2");
  expect(jobResultLabel("found-work", "a&b")).toBe("发现任务，正在 a&b 中运行");
  expect(jobResultLabel("custom-status")).toBe("custom-status");
  expect(formatRunningFor(10, 3670000)).toBe("运行中 — 1 小时 1 分钟");
  expect(i18n.t("workflow:unread", { count: 2 })).toBe("有 2 个自动化收到新消息。");
  expect(copiesWord(2)).toBe("2 个副本或工作树");
  expect(archiveSummary([])).toContain("已归档");
  setLanguage("en");
  expect(formatRunningFor(10, 3670000)).toBe("Running — 1h 1m");
  expect(copiesWord(2)).toBe("2 duplicates and worktrees");
});

it("indexes shortcuts in both languages and keeps the recorded chord", () => {
  setLanguage("zh-CN");
  expect(shortcutHint("⌘K is reserved by lpm")).toBe("⌘K 已由 lpm 保留");
  expect(shortcutHint("Ctrl+X is kept for the terminal")).toBe("Ctrl+X 留给终端使用");
  const entries = buildSearchEntries({ experimentalTTS: false }).map((e) => localizedEntry(e, true));
  for (const query of ["Next pane", "下一个窗格"]) {
    expect(matchSettings(entries, query).map((e) => e.id)).toContain("shortcut.paneFocusNext");
  }
});
