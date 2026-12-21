import { expect, it, vi } from "vitest";
import { rewindText } from "../conversation/rewind";
import { i18n } from "./index";

vi.mock("../components/InteractivePane", () => ({ interactiveSessions: new Map() }));
vi.mock("../terminal-io", () => ({ sendTerminalInput: vi.fn() }));

it("explains the scope of a rewind without changing the plan", async () => {
  const plan = { changed: 2, ran: true, prompt: "test", paths: [], later: [] };
  const language = i18n.language;
  try {
    await i18n.changeLanguage("zh-CN");
    expect(rewindText(plan)).toContain("命令造成的改动会保留");
    expect(rewindText({ ...plan, checkpoint: "id" })).toContain("撤销命令造成的改动");
    expect(rewindText({ ...plan, changed: 0, ran: false })).toContain("没有文件发生变化");
    await i18n.changeLanguage("en");
    expect(rewindText(plan)).toContain("2 files changed since then. Claude restores them");
    expect(rewindText({ ...plan, changed: 1 })).toContain("1 file changed since then. Claude restores it");
  } finally {
    await i18n.changeLanguage(language);
  }
});
