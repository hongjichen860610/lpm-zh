// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from "vitest";

vi.mock("../../bridge/runtime", () => ({ BrowserOpenURL: vi.fn() }));

afterEach(() => {
  vi.unstubAllEnvs();
  localStorage.removeItem("lpm-zh.displayLanguage");
  vi.resetModules();
});

it("starts the personal build in Chinese and restores an explicit language on restart", async () => {
  vi.stubEnv("VITE_LPM_ZH_PERSONAL", "1");
  const first = await import("./index");
  expect(first.i18n.language).toBe("zh-CN");
  first.setLanguage("en");
  vi.resetModules();
  const restarted = await import("./index");
  expect(restarted.i18n.language).toBe("en");
  restarted.setLanguage("zh-CN");
  vi.resetModules();
  expect((await import("./index")).i18n.language).toBe("zh-CN");
});

it("only offers release notes for the personal build", async () => {
  vi.stubEnv("VITE_LPM_ZH_PERSONAL", "1");
  const page = await import("../releasePage");
  expect(page.PERSONAL_BUILD).toBe(true);
  expect(page.UPDATES_INSTALL_IN_APP).toBe(false);
});
