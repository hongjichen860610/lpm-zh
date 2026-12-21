import { useCoreText } from "../../i18n";
import { useState } from "react";
import { rowProps } from "../../settings-registry";
import { SettingsSection } from "../SettingsSection";
import { BTN_SECONDARY } from "../ui/buttons";
import { MailAccountForm } from "./MailAccountForm";
import { MailAccountRow } from "./MailAccountRow";
import { useSettingsTarget } from "./settingsTarget";
import { useMailAccounts } from "./useMailAccounts";

// Settings › Mail accounts: the Gmail accounts an automation's "An email
// arrives" event listens to, on the machine Settings shows.
export function MailAccountsPane() {
  const tr = useCoreText();
  const { commands } = useSettingsTarget();
  const { accounts, refresh } = useMailAccounts(commands.mail);
  const [adding, setAdding] = useState(false);
  const row = rowProps("mail.accounts");
  const none = accounts?.length === 0;

  return (
    <SettingsSection
      id={row.id}
      title="Gmail"
      description={tr("advanced:anAutomationCanStartWhenAnEmail")}
      actions={
        accounts && !none && !adding ? (
          <button type="button" onClick={() => setAdding(true)} className={BTN_SECONDARY}>
            {tr("advanced:addAccount")}
          </button>
        ) : undefined
      }
    >
      {accounts === null && <p className="px-4 py-3 text-[12px] text-[var(--text-muted)]">{tr("advanced:checking")}</p>}
      {accounts?.map((account) => (
        <MailAccountRow
          key={account.id}
          account={account}
          onRemove={() => commands.mail.remove(account.id).then(refresh)}
        />
      ))}
      {(adding || none) && (
        <MailAccountForm
          mail={commands.mail}
          onAdded={() => {
            setAdding(false);
            void refresh();
          }}
          onCancel={none ? undefined : () => setAdding(false)}
        />
      )}
    </SettingsSection>
  );
}
