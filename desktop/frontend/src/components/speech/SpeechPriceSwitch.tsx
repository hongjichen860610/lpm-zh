import { i18n, useCoreText } from "../../i18n";
import { useSpeechPriceUnit } from "../../hooks/useSpeechPricing";
import type { SpeechPriceUnit } from "../../speech";
import { saveSettings } from "../../store/settings";
import { SegmentedControl } from "../ui/SegmentedControl";

const UNITS: readonly { value: SpeechPriceUnit; label: string }[] = [
  { value: "minute", get label() { return i18n.t("connected:minute"); } },
  { value: "hour", get label() { return i18n.t("connected:hour"); } },
];

// Whether every speech price reads per minute or per hour.
export function SpeechPriceSwitch() {
  const tr = useCoreText();
  const unit = useSpeechPriceUnit();
  return (
    <div className="flex items-center justify-between gap-3 pr-0.5 pl-2.5">
      <span className="text-[11px] text-[var(--text-muted)]">{tr("connected:pricePer")}</span>
      <SegmentedControl
        variant="subtle"
        ariaLabel={tr("connected:pricePer")}
        value={unit}
        options={UNITS}
        onChange={(next) => void saveSettings({ speechPriceUnit: next })}
      />
    </div>
  );
}
