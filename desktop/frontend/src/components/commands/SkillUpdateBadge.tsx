import { useCoreText } from "../../i18n";
import { StatusChip } from "../ui/StatusChip";

export function SkillUpdateBadge() {
  const tr = useCoreText();
  return <StatusChip tone="accent">{tr("workspace:updateAvailable")}</StatusChip>;
}
