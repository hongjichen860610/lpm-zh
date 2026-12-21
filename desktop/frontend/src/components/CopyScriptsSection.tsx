import { useCoreText } from "../i18n";
import { useEffect, useState } from "react";
import { ShieldAlert } from "lucide-react";
import { scriptsSummary } from "../copyScripts";
import { BarButton } from "./BarButton";
import { CollapsibleSection } from "./CollapsibleSection";
import { CopyScriptField } from "./CopyScriptField";
import { HELPER_TEXT } from "./ui/fields";
import type { CopyScriptsForm } from "./useCopyScripts";

interface CopyScriptsSectionProps {
  form: CopyScriptsForm;
  // Changes each time the dialog opens, which starts closed every time.
  session: number;
  originalName: string;
  item: string;
}

// The Duplicate and New worktree dialogs' Advanced section: the scripts every
// copy of the project runs. The choice is the original's and saves as soon as
// a field is left, like the other options copies share.
export function CopyScriptsSection({ form, session, originalName, item }: CopyScriptsSectionProps) {
  const tr = useCoreText();
  const { scripts, draft, edit, save, allow } = form;
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [session]);
  if (!scripts) return null;
  const held = scripts.setup.held || scripts.cleanup.held;

  return (
    <CollapsibleSection
      title={tr("git:advanced")}
      open={open}
      onToggle={() => setOpen((v) => !v)}
      summary={held ? <span className="text-[var(--accent-amber)]">{scriptsSummary(scripts)}</span> : scriptsSummary(scripts)}
    >
      <div className="space-y-4 px-4 py-3" onBlur={() => void save()}>
        {held && (
          <div className="flex items-center gap-2.5 text-[12px] leading-snug text-[var(--text-secondary)]">
            <ShieldAlert size={14} className="shrink-0 text-[var(--accent-amber)]" />
            <span className="min-w-0 flex-1">
              {tr("git:scriptsHeld")} <span className="font-mono">.lpm.yml</span> {tr("git:allowFirst")}
            </span>
            <BarButton strong onClick={allow}>
              {tr("git:allow")}
            </BarButton>
          </div>
        )}
        <CopyScriptField
          title={tr("git:setupScript")}
          hint={tr("git:setupTime", { item })}
          placeholder={tr("git:setupExample")}
          script={scripts.setup}
          value={draft.setup}
          onChange={(setup) => edit({ setup })}
        />
        <CopyScriptField
          title={tr("git:cleanupScript")}
          hint={tr("git:cleanupTime", { item })}
          placeholder={tr("git:cleanupExample")}
          script={scripts.cleanup}
          value={draft.cleanup}
          onChange={(cleanup) => edit({ cleanup })}
        />
        <p className={HELPER_TEXT}>
          {tr("git:bothScripts")} {originalName}{tr("git:regardless")}{" "}
          <span className="font-mono">$LPM_PROJECT_NAME</span> {tr("git:projectVar")}{" "}
          <span className="font-mono">$LPM_ORIGINAL_ROOT</span> {tr("git:rootVar")} {originalName}{tr("git:originalFolder")}
        </p>
      </div>
    </CollapsibleSection>
  );
}
