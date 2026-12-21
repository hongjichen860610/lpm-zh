import { composerPlaceholder, type ComposerTarget } from "../composerText";
import { i18n, type useCoreText } from "./index";

export function inputHint(target: ComposerTarget, tr: ReturnType<typeof useCoreText>) {
  if (i18n.language === "en") return composerPlaceholder(target);
  const { label, agent, answer, asked, midTurn, started } = target;
  if (answer) return tr("terminal:ask_" + answer, { agent: agent ?? "Agent" });
  if (agent === undefined) return tr("terminal:targetHint", { label });
  if (agent === null) return tr("terminal:commandIn", { label });
  const action = asked ? "answer" : midTurn ? "midTurn" : started ? "reply" : "ask";
  return tr("terminal:" + action, { agent });
}
