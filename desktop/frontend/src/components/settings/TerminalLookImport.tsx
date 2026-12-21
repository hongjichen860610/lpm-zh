import { useCoreText } from "../../i18n";
import { toast } from "../../notifications/toast";
import type { Settings } from "../../store/settings";
import type { TerminalThemeChoice } from "../../terminalThemeChoice";
import { lookPatch, lookSummary, previousOf, resolveFontFamily } from "../../terminalLooks";
import type { TerminalLook } from "./machineCommands";
import { TerminalLookSwatches } from "./TerminalLookSwatches";
import { useMachineList } from "./useMachineList";

interface TerminalLookImportProps {
  load: () => Promise<TerminalLook[]>;
  fonts: readonly string[];
  settings: Settings;
  choice: TerminalThemeChoice;
  update: (patch: Partial<Settings>) => Promise<void>;
}

// At the top of Settings › Terminal: the terminals on this computer with a
// look of their own, each a click from being this one's too.
export function TerminalLookImport({ load, fonts, settings, choice, update }: TerminalLookImportProps) {
  const tr = useCoreText();
  const looks = useMachineList(load);

  if (looks.length === 0) return null;

  const use = (look: TerminalLook) => {
    const patch = lookPatch(look, fonts, choice);
    const previous = previousOf(patch, settings);
    void update(patch).then(() =>
      toast.success(tr("advanced:terminalsNowUseAppSLook", { app: look.app }), {
        action: { label: tr("advanced:undo"), onClick: () => void update(previous) },
      }),
    );
  };

  return (
    <div data-settings-row="terminal.importLook" className="border-b border-[var(--border)] px-4 py-3">
      <p className="text-[13px] font-medium text-[var(--text-primary)]">{tr("advanced:useTheLookOfATerminalYou")}</p>
      <p className="mt-0.5 text-[12px] text-[var(--text-muted)]">
        {tr("advanced:itsFontSizeAndColorsComeAcross")}
      </p>
      <div className="mt-2.5 flex flex-col divide-y divide-[var(--border)] rounded-lg border border-[var(--border)]">
        {looks.map((look) => {
          const family = resolveFontFamily(look.fontFamily, fonts);
          const missingFont = !!look.fontFamily && !family;
          return (
            <div key={look.app} className="flex items-center gap-3 px-3 py-2">
              <span className="w-[112px] shrink-0 truncate text-[12.5px] font-medium text-[var(--text-primary)]">
                {look.app}
              </span>
              <TerminalLookSwatches look={look} />
              <span className="min-w-0 flex-1 truncate text-[12px] text-[var(--text-secondary)]" title={lookSummary(look, family)}>
                {lookSummary(look, family)}
                {missingFont && <span className="text-[var(--text-muted)]"> {tr("advanced:fontNotInstalledHere")}</span>}
              </span>
              <button
                type="button"
                onClick={() => use(look)}
                className="shrink-0 rounded-md border border-[var(--border)] px-2.5 py-1 text-[12px] text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)]"
              >
                {tr("advanced:useThisLook")}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
