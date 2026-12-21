// @vitest-environment happy-dom
import { resetText } from "../components/stats/limitsFormat";
import { afterEach, expect, it } from "vitest";
import { sameLoginLine, signedInLine, waitingLine } from "../claudeLoginStatus";
import { draftInput, draftIssue, newDraft, savedIn, blankEntry } from "../components/mcp/mcpDraft";
import { scopeTitle } from "../components/commands/commandsModel";
import { i18n, languageKey, setLanguage } from "./index";

afterEach(() => {
  setLanguage("system");
  localStorage.removeItem(languageKey);
});

it("translates Claude status without changing account and plan labels", () => {
  const status = { email: "dev+test@example.org", planLabel: "Max 20x", signedIn: true, sameAsName: "工作 & QA" };
  setLanguage("zh-CN");
  expect(signedInLine(status)).toBe("已登录 dev+test@example.org · Max 20x");
  expect(sameLoginLine(status)).toContain("工作 & QA");
  expect(waitingLine(status)).toContain("正在等待浏览器");
  setLanguage("en");
  expect(signedInLine(status)).toBe("Signed in as dev+test@example.org · Max 20x");
});

it("keeps MCP input and validation fields stable across languages", () => {
  const draft = { ...newDraft(true), name: "demo", command: "npx", args: "-y\nexample", env: [blankEntry("MODE", "dev")] };
  setLanguage("en");
  const original = draftInput(draft);
  setLanguage("zh-CN");
  expect(draftInput(draft)).toEqual(original);
  expect(savedIn(draft)).toContain(".codex/config.toml");
  expect(draftIssue({ ...draft, command: "" }, null)).toEqual({ field: "command", text: "请输入启动服务器的命令。" });
  expect(draftIssue({ ...draft, env: [...draft.env, blankEntry("MODE", "test")] }, null)?.text).toBe("MODE 重复出现。");
  expect(i18n.t("workspace:writtenValuesBecomeName")).toContain("${NAME}");
  expect(i18n.t("workspace:keysWillBeWrittenAsPlainText", { keys: "EXAMPLE_KEY" })).toContain("EXAMPLE_KEY 将以明文写入");
});

it("keeps project names, slash commands and regex group syntax intact", () => {
  setLanguage("zh-CN");
  expect(scopeTitle("project", "A&B")).toContain("A&B");
  expect(i18n.t("workspace:deleteName", { name: "review-it" })).toContain("/review-it");
  expect(i18n.t("workspace:replace1ForAGroup")).toContain("$1");
  expect(i18n.t("workspace:skillImport", { count: 3 })).toBe("已导入 3 个技能。");
  setLanguage("en");
  expect(i18n.t("workspace:skillImport", { count: 1 })).toBe("Imported 1 skill.");
});

it("switches reset time units without changing the reset instant", () => {
  setLanguage("zh-CN");
  expect(resetText(3660, 0)).toBe("1 小时 1 分钟后重置");
  expect(resetText(90000, 0)).toBe("1 天 1 小时后重置");
  expect(resetText(0, 0)).toBe("");
  setLanguage("en");
  expect(resetText(3660, 0)).toBe("resets in 1h 1m");
});
