import { i18n, useCoreText } from "../../i18n";
import { Palette, SunMoon } from "lucide-react";
import type { TerminalThemeMode } from "../../terminalThemeChoice";
import { SegmentButton } from "./SegmentButton";

const MODES = [
  { mode: "single", get label() { return i18n.t("advanced:oneTheme"); }, Icon: Palette },
  { mode: "follow", get label() { return i18n.t("advanced:followAppAppearance"); }, Icon: SunMoon },
] as const;

export function TerminalThemeModeControl({
  mode,
  onChange,
}: {
  mode: TerminalThemeMode;
  onChange: (mode: TerminalThemeMode) => void;
}) {
  const tr = useCoreText();
  return (
    <div
      role="group"
      aria-label={tr("advanced:terminalThemeMode")}
      data-settings-row="terminal.themeFollow"
      className="flex rounded-lg border border-[var(--border)] bg-[var(--bg-primary)] p-0.5"
    >
      {MODES.map(({ mode: value, label, Icon }) => (
        <SegmentButton
          key={value}
          label={label}
          icon={<Icon size={12} strokeWidth={2} />}
          active={mode === value}
          onClick={() => {
            if (value !== mode) onChange(value);
          }}
        />
      ))}
    </div>
  );
}
