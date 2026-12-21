import { MACHINE as english } from "../machineWords";
import { i18n } from "./index";

const noun = english.noun === "Mac" ? "Mac" : "电脑";

export const MACHINE = {
  get noun() { return i18n.language === "zh-CN" ? noun : english.noun; },
  get Noun() { return i18n.language === "zh-CN" ? noun : english.Noun; },
  get plural() { return i18n.language === "zh-CN" ? noun : english.plural; },
  get Plural() { return i18n.language === "zh-CN" ? noun : english.Plural; },
  get thisMachine() { return i18n.language === "zh-CN" ? "这台" + noun : english.thisMachine; },
  get ThisMachine() { return i18n.language === "zh-CN" ? "这台" + noun : english.ThisMachine; },
  get ThisMachineTitle() { return i18n.language === "zh-CN" ? "这台" + noun : english.ThisMachineTitle; },
  get anotherMachine() { return i18n.language === "zh-CN" ? "另一台" + noun : english.anotherMachine; },
  get AnotherMachine() { return i18n.language === "zh-CN" ? "另一台" + noun : english.AnotherMachine; },
  get otherMachine() { return i18n.language === "zh-CN" ? "对方的" + noun : english.otherMachine; },
  get OtherMachine() { return i18n.language === "zh-CN" ? "对方的" + noun : english.OtherMachine; },
};
