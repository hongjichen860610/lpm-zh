// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { PortConflictPicker } from "../components/project-detail/PortConflictPicker";
import { ReadyPicker } from "../components/project-detail/ReadyPicker";
import { ServiceReadyBadge } from "../components/terminal/ServiceReadyBadge";
import { i18n, languageKey, setLanguage } from "./index";

let el: HTMLDivElement;
let root: ReturnType<typeof createRoot>;

beforeEach(() => {
  setLanguage("zh-CN");
  el = document.createElement("div");
  root = createRoot(el);
});

afterEach(async () => {
  await act(async () => root.unmount());
  setLanguage("system");
  localStorage.removeItem(languageKey);
});

it("keeps stored port policies independent of labels", async () => {
  const change = vi.fn();
  await act(async () => root.render(<PortConflictPicker verb="start" value="free" onChange={change} />));
  const buttons = Array.from(el.querySelectorAll("button"));
  expect(buttons.map(b => b.textContent)).toEqual(["询问", "释放端口", "不启动"]);
  for (const b of buttons) b.click();
  expect(change.mock.calls).toEqual([[""], ["free"], ["fail"]]);
  await act(async () => setLanguage("en"));
  expect(buttons[2].textContent).toBe("Don’t start");
});

it("preserves readiness kinds and timeout while showing a localized error", async () => {
  const change = vi.fn();
  await act(async () => root.render(<ReadyPicker value={{ kind: "port", value: "65536", timeout: "12" }}
    onChange={change} servicePort={3000} dependents={["web"]} />));
  expect(el.textContent).toContain("端口号必须介于 1 和 65535 之间");
  const log = Array.from(el.querySelectorAll("button")).find(b => b.textContent === "日志匹配");
  log!.click();
  expect(change).toHaveBeenCalledWith({ kind: "log", value: "", timeout: "12" });
});

it("preserves dependency names and provider error details", async () => {
  await act(async () => root.render(<ServiceReadyBadge readiness="waiting" waitingFor={["api-v2"]} />));
  expect(el.textContent).toBe("等待 api-v2");
  await act(async () => root.render(<ServiceReadyBadge readiness="notReady" readyError="ECONNREFUSED :9000" />));
  expect(el.querySelector("span")?.title).toContain("ECONNREFUSED :9000");
  await act(async () => setLanguage("en"));
  expect(el.textContent).toBe("Not ready");
});

it("renders counts, project names and the literal port variable", () => {
  expect(i18n.t("services:portsMany", { count: 2, machines: 3 })).toContain("3 台电脑上共有 2 个端口");
  expect(i18n.t("services:fixedPort", { name: "api", port: 3000 })).toContain("$PORT");
  expect(i18n.t("services:removeService", { name: "api&worker" })).toContain("api&worker");
});
