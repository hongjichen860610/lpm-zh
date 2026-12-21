import { isTauri } from "@tauri-apps/api/core";
import { emit } from "@tauri-apps/api/event";
import { isMac } from "../platform";
import { i18n } from "./index";

export function initMenuLanguage() {
  if (!isMac || !isTauri()) return;
  const update = (language: string) => {
    void emit("lpm-display-language", language).catch((error) => console.warn("Menu language", error));
  };
  i18n.on("languageChanged", update);
  update(i18n.language);
}
