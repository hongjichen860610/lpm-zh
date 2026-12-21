// @vitest-environment happy-dom
import { afterEach, expect, it } from "vitest";
import { ago, routePhrase } from "../mobile/phoneStatus";
import { keepAwakeText, reachHeadline } from "../mobile/reachStatus";
import { chosenFields, CODE_CHOICES, ruleChoices, shareChoices } from "../signInChoices";
import { STATUSLINE_LABELS } from "../components/StatusLinePresetPicker";
import { languageKey, setLanguage } from "./index";

afterEach(() => {
  setLanguage("system");
  localStorage.removeItem(languageKey);
});

it("switches elapsed time, network scope and battery labels without changing reachability", () => {
  const reach = { enabled: true, running: true, bindError: null, tailscale: false,
    tailscaleHost: null, builtInRunning: false, deviceUsedTailscale: false };
  setLanguage("zh-CN");
  expect(ago(0, 120000)).toBe("2 分钟前");
  expect(ago(0, 86400000)).toBe("昨天");
  expect(routePhrase("tailscale", "Mac")).toContain("Tailscale");
  expect(reachHeadline(reach, "Mac")).toEqual({ tone: "starting", label: "已开启 · 仅限当前网络" });
  expect(keepAwakeText("battery", "A&B")).toContain("A&B");
  setLanguage("en");
  expect(ago(0, 60000)).toBe("1 minute ago");
  expect(ago(0, 120000)).toBe("2 minutes ago");
  expect(reachHeadline(reach, "Mac").tone).toBe("starting");
});

it("keeps login permissions and selected project IDs while translating choices", () => {
  const choices = { share: "pick", picked: ["A&B"], code: "ask", key: "", rule: "ask" } as const;
  const payload = () => chosenFields({ ...choices, picked: [...choices.picked] });
  setLanguage("en");
  const before = payload();
  expect(CODE_CHOICES[1].label).toBe("Authenticator key");
  setLanguage("zh-CN");
  expect(CODE_CHOICES[1].label).toBe("身份验证器密钥");
  expect(shareChoices("A&B")[0].label).toBe("仅限 A&B");
  expect(ruleChoices(true).map((c) => c.value)).toEqual(["ask", "touchId", "always"]);
  expect(payload()).toEqual(before);
});

it("updates status line labels in place", () => {
  setLanguage("zh-CN");
  expect(STATUSLINE_LABELS.custom).toBe("自定义");
  setLanguage("en");
  expect(STATUSLINE_LABELS.custom).toBe("Custom");
});
