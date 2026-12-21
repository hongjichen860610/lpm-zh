import { useCoreText } from "../i18n";
import { primaryHint } from "../shortcutHints";
import { BTN_PRIMARY } from "./ui/buttons";

// An editor's Save, with its ⌘S shortcut inside the button.
export function SaveButton({
  saving,
  disabled = false,
  onSave,
}: {
  saving: boolean;
  disabled?: boolean;
  onSave: () => void;
}) {
  const tr = useCoreText();
  return (
    <button
      type="button"
      onClick={onSave}
      disabled={saving || disabled}
      className={`${BTN_PRIMARY} inline-flex items-center gap-2`}
    >
      {saving ? tr("services:saveBusy") : tr("services:save")}
      {!saving && <span className="text-[11px] opacity-70">{primaryHint("s")}</span>}
    </button>
  );
}
