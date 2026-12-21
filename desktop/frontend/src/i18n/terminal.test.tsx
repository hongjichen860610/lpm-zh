// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { ConversationFindScope } from "../components/conversation/ConversationFindScope";
import { languageKey, setLanguage } from "./index";

it("translates chat search without changing the project name or scope value", async () => {
  const el = document.createElement("div");
  const root = createRoot(el);
  const select = vi.fn();
  try {
    setLanguage("zh-CN");
    await act(async () => root.render(
      <ConversationFindScope scope="chat" count={0} label="Dev & QA" onScope={select} />
    ));
    expect(el.textContent).toContain("当前对话 · 0");
    expect(el.textContent).toContain("所有 Dev & QA 对话");
    el.querySelectorAll("button")[1].click();
    expect(select).toHaveBeenCalledWith("all");
    await act(async () => setLanguage("en"));
    expect(el.textContent).toContain("All Dev & QA chats");
  } finally {
    await act(async () => root.unmount());
    setLanguage("system");
    localStorage.removeItem(languageKey);
  }
});
