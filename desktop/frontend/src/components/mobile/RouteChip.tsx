import { useCoreText } from "../../i18n";
import { StatusChip } from "../ui/StatusChip";

/** Whether a way in works right now: Ready while remote control is live. */
export function RouteChip({ state }: { state: "ready" | "starting" | "off" }) {
  const tr = useCoreText();
  if (state === "ready") {
    return (
      <StatusChip tone="success" dot>
        {tr("connected:ready")}
      </StatusChip>
    );
  }
  return <StatusChip>{state === "starting" ? tr("connected:starting") : tr("connected:off")}</StatusChip>;
}
