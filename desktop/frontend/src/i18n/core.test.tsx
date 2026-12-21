// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it } from "vitest";
import { buildSearchEntries, matchSettings } from "../settings-registry";
import { effortText, i18n, languageKey, setLanguage, useCoreText } from "./index";
import { localizedEntry } from "./settingsRows";

afterEach(() => {
  setLanguage("system");
  localStorage.removeItem(languageKey);
});

function signature(value: unknown, path = ""): unknown {
  if (typeof value === "string") {
    expect(value.trim(), path).not.toBe("");
    // English passes through the OS name, Chinese uses a fixed local noun.
    if (path === "common.machine" || path === "common.trash") return [];
    return (value.match(/{{[^}]+}}/g) ?? []).sort();
  }
  return Object.fromEntries(Object.entries(value as object)
    .map(([key, child]) => [key, signature(child, path + "." + key)]));
}

it.each(["common", "agents", "home", "projects", "navigation", "settings", "services", "terminal", "git", "workflow", "advanced", "workspace", "connected", "interface"])(
  "matches English keys and placeholders in %s", (ns) => {
    const en = i18n.getResourceBundle("en", ns);
    expect(en).toBeDefined();
    expect(signature(i18n.getResourceBundle("zh-CN", ns), ns)).toEqual(signature(en, ns));
  },
);

it.each([true, false])("finds both aliases with Chinese mode %s", (chinese) => {
  const entries = buildSearchEntries({ experimentalTTS: false }).map((e) => localizedEntry(e, chinese));
  for (const query of ["Open at login", "登录时打开"]) {
    expect(matchSettings(entries, query).map((e) => e.id)).toContain("general.openAtLogin");
  }
});

it("updates visible labels without rewriting identifiers or custom levels", async () => {
  function Example() {
    const tr = useCoreText();
    return <>{tr("projects:offer", { repo: "示例/a&b" })} {tr("agents:start", { agent: "Codex" })} {effortText("medium", "Med")}</>;
  }
  const el = document.createElement("div");
  const root = createRoot(el);
  try {
    setLanguage("en");
    await act(async () => root.render(<Example />));
    const original = el.textContent;
    expect(original).toContain("Med");
    await act(async () => setLanguage("zh-CN"));
    expect(el.textContent).toBe("克隆 示例/a&b？ 启动 Codex 中");
    expect(effortText("custom", "Custom")).toBe("Custom");
    await act(async () => setLanguage("en"));
    expect(el.textContent).toBe(original);
  } finally {
    await act(async () => root.unmount());
  }
});
