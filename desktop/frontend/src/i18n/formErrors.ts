import { MAX_READY_TIMEOUT } from "../serviceReady";
import type { useCoreText } from "./index";
import en from "./locales/en/services.json";

const messages = ["portBounds", "needPort", "badPort", "needUrl", "needLog"] as const;

export function formErrorText(message: string, tr: ReturnType<typeof useCoreText>) {
  const key = messages.find((id) => en[id] === message);
  if (key) return tr("services:" + key);
  if (message === en.badTimeout.replace("{{max}}", String(MAX_READY_TIMEOUT))) {
    return tr("services:badTimeout", { max: MAX_READY_TIMEOUT });
  }
  const duplicate = /^A (service|profile) named "(.+)" already exists$/.exec(message);
  if (!duplicate) return message;
  return tr("services:exists", { entity: tr("services:entity_" + duplicate[1]), name: duplicate[2] });
}
