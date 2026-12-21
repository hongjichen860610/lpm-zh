import { useCoreText } from "../i18n";
import { BookmarkPlus } from "lucide-react";
import type { ComposerToolVariant } from "../composerTools";
import { COMPOSER_TOOLTIP_DELAY_MS } from "../composerText";
import { COMPOSER_TOOL_BUTTON_CLASS } from "./composerToolStyles";
import { ContextMenuItem } from "./ui/ContextMenuItem";
import { Tooltip } from "./ui/Tooltip";

interface ComposerSaveCommandButtonProps {
  variant?: ComposerToolVariant;
  disabled: boolean;
  onClick: () => void;
}



// Turns the prompt in the input into an lpm skill: the Skills tab opens with a
// new skill holding it, ready for a name and a folder.
export function ComposerSaveCommandButton({ variant = "button", disabled, onClick }: ComposerSaveCommandButtonProps) {
  const tr = useCoreText();
  const LABEL = tr("terminal:tool_saveCommand");
  if (variant === "row") {
    return (
      <ContextMenuItem
        label={LABEL}
        description={disabled ? tr("terminal:typeFirst") : tr("terminal:slashUse")}
        icon={<BookmarkPlus size={13} />}
        disabled={disabled}
        onClick={onClick}
      />
    );
  }
  return (
    <Tooltip content={disabled ? tr("terminal:typeFirst") : LABEL} delay={COMPOSER_TOOLTIP_DELAY_MS}>
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-label={LABEL}
        className={`${COMPOSER_TOOL_BUTTON_CLASS} disabled:opacity-40`}
      >
        <BookmarkPlus size={15} />
      </button>
    </Tooltip>
  );
}
