import { useCoreText } from "../../i18n";
import { rowProps } from "../../settings-registry";
import { SettingsRow } from "../SettingsRow";
import { SettingsSection } from "../SettingsSection";
import { UpdateChannelRow } from "../UpdateChannelRow";

// A connected machine's lpm. Updating it is offered on its sidebar header, where
// its progress shows too.
export function PeerAboutSection({ version }: { version: string }) {
  const tr = useCoreText();
  return (
    <SettingsSection title={tr("advanced:about")}>
      <SettingsRow {...rowProps("general.version")}>
        <span className="text-xs text-[var(--text-muted)]">{version || tr("advanced:unknown")}</span>
      </SettingsRow>
      <UpdateChannelRow />
    </SettingsSection>
  );
}
