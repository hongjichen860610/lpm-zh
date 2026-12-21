import { i18n, useCoreText } from "../../i18n";
import { useEffect } from "react";
import { useConfirmFlash } from "../../hooks/useConfirmFlash";
import { SettingsRow } from "../SettingsRow";
import { BTN_SECONDARY } from "../ui/buttons";
import { ConfirmNote } from "../ui/ConfirmNote";
import { checkKokoro, installKokoro, uninstallKokoro, useKokoroEngines, type KokoroStatus } from "./kokoroEngine";
import { useSettingsTarget } from "./settingsTarget";
import { Spinner } from "./Spinner";

const KOKORO_DESCRIPTION: Record<KokoroStatus, string> = {
  get checking() { return i18n.t("advanced:checkingAlt"); },
  get installed() { return i18n.t("advanced:installed"); },
  get "not-installed"() { return i18n.t("advanced:notInstalled"); },
  get installing() { return i18n.t("advanced:installing"); },
  get uninstalling() { return i18n.t("advanced:uninstalling"); },
};

export function KokoroEngineRow() {
  const tr = useCoreText();
  const { commands } = useSettingsTarget();
  const status = useKokoroEngines((state) => state.status.get(commands)) ?? "checking";
  const [confirmed, flashConfirmed] = useConfirmFlash();

  useEffect(() => {
    void checkKokoro(commands);
  }, [commands]);

  const handleInstall = async () => {
    if (await installKokoro(commands)) flashConfirmed();
  };

  const handleUninstall = async () => {
    if (await uninstallKokoro(commands)) flashConfirmed();
  };

  return (
    <SettingsRow id="tts.kokoro" label={tr("advanced:kokoroEngine")} description={KOKORO_DESCRIPTION[status]}>
      {confirmed ? (
        <ConfirmNote>{status === "installed" ? tr("advanced:installed") : tr("advanced:uninstalled")}</ConfirmNote>
      ) : status === "installed" ? (
        <button onClick={handleUninstall} className={BTN_SECONDARY}>{tr("advanced:uninstall")}</button>
      ) : status === "not-installed" ? (
        <button onClick={handleInstall} className={BTN_SECONDARY}>{tr("advanced:installAlt")}</button>
      ) : (
        <Spinner />
      )}
    </SettingsRow>
  );
}
