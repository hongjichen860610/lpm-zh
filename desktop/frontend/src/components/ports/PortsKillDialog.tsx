import { useCoreText } from "../../i18n";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import { isOutside, type ListeningPort } from "./portsModel";
import { systemHolder } from "./systemHolders";

interface PortsKillDialogProps {
  port: ListeningPort | null;
  onCancel: () => void;
  onConfirm: (port: ListeningPort) => void;
}

export function PortsKillDialog({ port, onCancel, onConfirm }: PortsKillDialogProps) {
  const tr = useCoreText();
  const name = port?.process || tr("services:theProcess");
  const where = port && !isOutside(port) ? tr("services:terminalWhere", { project: port.projectLabel || port.project }) : "";
  const system = port ? systemHolder(port) : null;
  return (
    <ConfirmDialog
      open={!!port}
      title={port ? tr("services:killTitle", { name, port: port.port }) : undefined}
      body={
        port && (
          <>
            {name} (PID {port.pid}){where} {tr("services:holdsThisPortEndingItFreesThe")}
            {system && (
              <>
                {" "}
                {tr("services:itSPartOfTheSystemWhich")}
                {system.fix && ` ${system.fix(port.port)}`}
              </>
            )}
          </>
        )
      }
      confirmLabel={tr("services:kill")}
      variant="destructive"
      onCancel={onCancel}
      onConfirm={() => port && onConfirm(port)}
    />
  );
}
