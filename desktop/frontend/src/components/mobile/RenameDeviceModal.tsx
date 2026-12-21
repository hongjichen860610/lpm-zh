import { useCoreText } from "../../i18n";
import { RenameModal } from "../RenameModal";
import { deviceName } from "../../mobile/pairingCode";
import type { PhoneDevice } from "../../mobile/phoneStatus";

export function RenameDeviceModal({
  device,
  machine,
  open,
  onClose,
  onRename,
}: {
  device: PhoneDevice;
  machine: string;
  open: boolean;
  onClose: () => void;
  onRename: (id: string, name: string) => void;
}) {
  const tr = useCoreText();
  return (
    <RenameModal
      open={open}
      title={tr("connected:renameDeviceAlt")}
      description={tr("connected:onlyMachineUsesThisNameNothingChanges", { machine })}
      initialValue={deviceName(device)}
      placeholder={device.phoneName || "iPhone"}
      allowEmpty
      submitLabel={(value) => (value ? tr("connected:save") : tr("connected:useTheDeviceSOwnName"))}
      onClose={onClose}
      onSubmit={(value) => {
        onClose();
        onRename(device.id, value);
      }}
    />
  );
}
