import { useCoreText } from "../../i18n";
import type { GenerateProvider } from "../../generate";
import { forgetSpeechVoices } from "../../hooks/useSpeechVoices";
import { rowProps, type SettingsRowId } from "../../settings-registry";
import { OpenAIKeyField } from "../OpenAIKeyField";
import { SettingsRow } from "../SettingsRow";
import { KeyLinks } from "../speech/KeyLinks";
import { useSettingsTarget } from "./settingsTarget";

// A provider's key on the machine Settings shows: saved there, never read back.
export function GenerateKeyRow({
  id,
  provider,
  placeholder,
  saved,
  onChange,
}: {
  id: SettingsRowId;
  provider: GenerateProvider;
  placeholder: string;
  saved: boolean | null;
  onChange: () => void;
}) {
  const tr = useCoreText();
  const { machine, commands } = useSettingsTarget();
  const row = rowProps(id);
  const where = machine.kind === "local" ? tr("advanced:thisComputer") : machine.name;
  const changed = () => {
    forgetSpeechVoices(commands.speech, provider);
    onChange();
  };
  const description =
    saved === null ? tr("advanced:checking") : saved ? tr("advanced:descriptionSavedOnWhere", { description: row.description, where }) : row.description;

  return (
    <SettingsRow
      id={row.id}
      label={row.label}
      description={description}
      below={saved === false ? <KeyLinks keyId={provider} /> : undefined}
    >
      <OpenAIKeyField
        saved={saved}
        placeholder={placeholder}
        label={tr("advanced:labelApiKey", { label: row.label })}
        onSave={(key) => commands.generate.setKey(provider, key).then(changed)}
        onClear={() => commands.generate.clearKey(provider).then(changed)}
      />
    </SettingsRow>
  );
}
