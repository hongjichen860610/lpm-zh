import { useCoreText } from "../../i18n";
import { Switch } from "../ui/Switch";

interface RestartOnCrashSwitchProps {
  value: boolean;
  onChange: (next: boolean) => void;
}

export function RestartOnCrashSwitch({ value, onChange }: RestartOnCrashSwitchProps) {
  const tr = useCoreText();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={value}
      onClick={() => onChange(!value)}
      className="flex w-full items-center justify-between gap-4 text-left"
    >
      <span className="min-w-0">
        <span className="block text-[13px] font-medium text-[var(--text-primary)]">{tr("services:autoRestart")}</span>
        <span className="mt-0.5 block text-[11px] text-[var(--text-muted)]">
          {tr("services:retryInfo")}
        </span>
      </span>
      <Switch checked={value} />
    </button>
  );
}
