// @vitest-environment happy-dom
import { afterEach, expect, it } from "vitest";
import { commitsText, followLabel } from "../autoPull";
import { deckLabel } from "../components/sidebarDeck";
import { mergeTitle, fileStateLabel } from "../mergeConflicts";
import { mergedOfferText } from "../mergedCopies";
import { offersAutostash } from "../gitPullErrors";
import { offersPullFirst } from "../gitPushErrors";
import { originActionLabel, originMarkTitle } from "../originStatus";
import { removalConfirmPhrase, removalTitle, unsavedWorkPills } from "../removalGroups";
import type { ProjectInfo } from "../types";
import { languageKey, setLanguage } from "./index";

afterEach(() => {
  setLanguage("system");
  localStorage.removeItem(languageKey);
});

it("localizes dynamic Git labels while preserving branch names and confirmation text", () => {
  setLanguage("zh-CN");
  const mark = { kind: "behind", behind: 2 } as const;
  expect(originMarkTitle(mark, "功能/登录")).toBe("远程在 功能/登录 上有 2 个新提交");
  expect(originActionLabel(mark)).toBe("↓ 拉取 2");
  expect(mergeTitle({ merging: true, source: "功能", files: [] }, "main")).toBe("正在将 功能 合并到 main");
  expect(fileStateLabel({ path: "a.ts", conflicts: 0, firstLine: 0, resolved: true }, "theirs"))
    .toBe("已解决 · 使用传入版本");
  expect(removalTitle(2)).toBe("删除 2 个项目？");
  expect(unsavedWorkPills({ changed: 1, untracked: 0, unpushed: 2, base: "main" }))
    .toEqual(["1 个未提交文件", "2 个尚未进入 main 的提交"]);
  expect(removalConfirmPhrase(2)).toBe("delete 2");
  expect(offersAutostash("Blocked: pull with autostash")).toBe(true);
  expect(offersPullFirst("Pull first, then push")).toBe(true);
  expect(offersAutostash("blocked in Chinese")).toBe(false);
  expect(offersPullFirst("先拉取再推送")).toBe(false);
});

it("localizes copy and worktree summaries, then restores the English defaults", () => {
  const web = { name: "web-1", parentName: "web", root: "/code/web-1" } as ProjectInfo;
  setLanguage("zh-CN");
  expect(mergedOfferText([web], "web")).toBe("web 的 1 个副本已合并。");
  expect(followLabel(web, [web], "all", "web")).toBe("跟随 web（开启）");
  expect(commitsText(1)).toBe("1 个提交");
  expect(deckLabel([web], "web", true)).toBe("显示 web 下的 1 个副本");
  setLanguage("en");
  expect(mergedOfferText([web], "web")).toBe("1 copy of web is merged.");
  expect(followLabel(web, [web], "all", "web")).toBe("Same as web (On)");
});
