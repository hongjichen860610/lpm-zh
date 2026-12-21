// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { ShareAccessPicker } from "../components/share/ShareAccessPicker";
import { ServerSetupQuestion } from "../components/connections/ServerSetupQuestion";
import { CopyCodeButton } from "../components/mobile/CopyCodeButton";
import { i18n, languageKey, setLanguage } from "./index";

afterEach(() => {
  vi.restoreAllMocks();
  setLanguage("system");
  localStorage.removeItem(languageKey);
});

it("switches shared keyboard labels without changing the permission values", async () => {
  const el = document.createElement("div");
  const root = createRoot(el);
  const change = vi.fn();
  try {
    setLanguage("zh-CN");
    await act(async () => root.render(<ShareAccessPicker canType onChange={change} />));
    expect(el.textContent).toContain("执行命令");
    const buttons = el.querySelectorAll("button");
    expect(buttons[1].textContent).toBe("观看并输入");
    buttons[0].click();
    await act(async () => setLanguage("en"));
    expect(buttons[1].textContent).toBe("Watch and type");
    buttons[1].click();
    expect(change.mock.calls).toEqual([[false], [true]]);
  } finally {
    await act(async () => root.unmount());
  }
});

it("keeps the SSH host, fingerprint and verification command verbatim", async () => {
  const el = document.createElement("div");
  const root = createRoot(el);
  try {
    setLanguage("zh-CN");
    await act(async () => root.render(
      <ServerSetupQuestion host="dev.example" account="test"
        need={{ kind: "trustHost", fingerprint: "SHA256:Test+/=", keyType: "ED25519" }}
        onCancel={vi.fn()} onAnswer={vi.fn()} />
    ));
    expect(el.textContent).toContain("dev.example");
    expect(el.textContent).toContain("SHA256:Test+/=");
    expect(el.textContent).toContain("ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub");
    expect(el.textContent).toContain("信任并继续");
  } finally {
    await act(async () => root.unmount());
  }
});

it("copies the original pairing code with leading zeros", async () => {
  const el = document.createElement("div");
  const root = createRoot(el);
  const write = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();
  try {
    setLanguage("zh-CN");
    await act(async () => root.render(<CopyCodeButton code="001234" />));
    const button = el.querySelector("button")!;
    expect(button.getAttribute("aria-label")).toBe("复制配对码");
    await act(async () => button.click());
    expect(write).toHaveBeenCalledWith("001234");
  } finally {
    await act(async () => root.unmount());
  }
});

it("preserves the plaintext warning and localizes MCP and import counts", () => {
  setLanguage("zh-CN");
  expect(i18n.t("connected:deleteItWhenYouReDoneIt")).toContain("明文");
  expect(i18n.t("connected:servers", { count: 2 })).toBe("2 个 MCP 服务器");
  expect(i18n.t("connected:importLogins", { count: 1 })).toBe("导入 1 条登录凭据");
  setLanguage("en");
  expect(i18n.t("connected:servers", { count: 1 })).toBe("1 MCP server");
  expect(i18n.t("connected:servers", { count: 2 })).toBe("2 MCP servers");
});
