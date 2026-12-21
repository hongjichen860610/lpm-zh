import { useCoreText } from "../../i18n";
import { ChevronRight } from "lucide-react";
import { useClaudeAccountsOf } from "../../hooks/useClaudeAccountsOf";
import { peerSlugOf } from "../../peer/markers";
import { openClaudeAccountSettings } from "../../store/claudeAccountPin";
import type { ConfigForm } from "../../visualConfigYaml";
import { ConfigField } from "./ConfigField";
import { ConfigSelect } from "./ConfigSelect";
import { TEXT_ACTION } from "../ui/buttons";

const INHERIT_OPTION = "__inherit__";
const MAIN_OPTION = "__main__";
const LIST_OPTION = "__list__";

// Which option the Claude account select shows for the project's own keys.
function claudeChoiceValue(form: ConfigForm): string {
  if (form.claudeAccount !== null) return form.claudeAccount;
  if (form.claudeAccounts?.length) return LIST_OPTION;
  if (form.claudeAccounts) return MAIN_OPTION;
  return form.parentName ? INHERIT_OPTION : MAIN_OPTION;
}

function claudeChoicePatch(value: string, form: ConfigForm): Partial<ConfigForm> {
  if (value === LIST_OPTION) return {};
  if (value === INHERIT_OPTION) return { claudeAccount: null, claudeAccounts: null };
  if (value === MAIN_OPTION) return { claudeAccount: null, claudeAccounts: form.parentName ? [] : null };
  return { claudeAccount: value, claudeAccounts: null };
}

export function ClaudeAccountField({
  projectName,
  form,
  onChange,
}: {
  // The project, whose machine's accounts are the ones offered.
  projectName: string;
  form: ConfigForm;
  onChange: (patch: Partial<ConfigForm>) => void;
}) {
  // Null while a paired machine's are loading, or from one too old to share them.
  const tr = useCoreText();
  const machine = useClaudeAccountsOf(projectName);
  const accounts = machine?.accounts ?? [];
  const unlisted = Boolean(form.claudeAccount) && !accounts.some((a) => a.id === form.claudeAccount);

  return (
    <div className="min-w-0">
      <ConfigField label={tr("workspace:claudeAccount")}>
        <ConfigSelect
          value={claudeChoiceValue(form)}
          onChange={(v) => onChange(claudeChoicePatch(v, form))}
          invalid={unlisted && machine !== null}
          options={[
            ...(form.parentName ? [{ value: INHERIT_OPTION, label: tr("workspace:inherit") }] : []),
            // With no account added yet the main pool is the main login alone.
            { value: MAIN_OPTION, label: accounts.length === 0 ? tr("workspace:primary") : tr("workspace:mainAccounts") },
            ...(form.claudeAccounts?.length ? [{ value: LIST_OPTION, label: tr("workspace:ownList") }] : []),
            { value: "", label: tr("workspace:mainLoginOnly") },
            ...accounts.map((a) => {
              const email = machine?.statuses[a.id]?.email;
              return { value: a.id, label: email ? `${a.label} — ${email}` : a.label };
            }),
            ...(unlisted && form.claudeAccount
              ? [
                  {
                    value: form.claudeAccount,
                    label: machine ? tr("workspace:removed") : tr("workspace:ownAccount"),
                  },
                ]
              : []),
          ]}
        />
      </ConfigField>
      <button
        type="button"
        onClick={() => openClaudeAccountSettings(peerSlugOf(projectName))}
        className={`-ml-1.5 mt-1 ${TEXT_ACTION}`}
      >
        {tr("workspace:manage")}
        <ChevronRight size={12} strokeWidth={2} className="-mr-0.5" />
      </button>
    </div>
  );
}
