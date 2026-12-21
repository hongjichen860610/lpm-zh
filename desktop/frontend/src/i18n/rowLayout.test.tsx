// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it } from "vitest";
import { RowDetailFace } from "../components/RowDetailFace";
import { ROW_DETAILS, ROW_PRESET_LABELS } from "../sidebarRowLayout";
import { CARD_ONLY_DETAILS } from "../boardCardLayout";
import { detailInfo } from "../layoutDetail";
import { i18n, languageKey, setLanguage } from "./index";

it("covers every layout detail, hint and preset", () => {
  for (const field of [...ROW_DETAILS, ...CARD_ONLY_DETAILS]) {
    for (const part of ["field", "hint"]) {
      const key = part + "_" + field;
      expect(i18n.getResource("en", "navigation", key)).toBe(detailInfo(field)[part === "field" ? "label" : "hint"]);
      expect(i18n.getResource("zh-CN", "navigation", key)).toBeTruthy();
    }
  }
  for (const [id, label] of Object.entries(ROW_PRESET_LABELS)) {
    expect(i18n.getResource("en", "navigation", "preset_" + id)).toBe(label);
    expect(i18n.getResource("zh-CN", "navigation", "preset_" + id)).toMatch(/[一-龥]/);
  }
});

it("switches row previews live and preserves branch names", async () => {
  const el = document.createElement("div");
  const root = createRoot(el);
  try {
    setLanguage("zh-CN");
    await act(async () => root.render(<>
      <RowDetailFace detail="branch" value="feat/qr-login" />
      <RowDetailFace detail="files" value="8 files" />
      <RowDetailFace detail="commit" value="3w" />
      <RowDetailFace detail="checks" value="" />
    </>));
    expect(el.textContent).toBe("分支feat/qr-login已更改文件8 个文件最近提交3周前检查暂无");
    await act(async () => setLanguage("en"));
    expect(el.textContent).toBe("Branchfeat/qr-loginChanged files8 filesLast commit3wChecksnone here");
  } finally {
    await act(async () => root.unmount());
    setLanguage("system");
    localStorage.removeItem(languageKey);
  }
});
