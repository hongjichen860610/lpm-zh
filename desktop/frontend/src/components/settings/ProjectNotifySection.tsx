import { useCoreText } from "../../i18n";
import { Play, RotateCcw } from "lucide-react";
import { useNow } from "../../hooks/useNow";
import { LEVELS, effectiveLevel, isMuted, type ProjectNotifyLevel } from "../../projectNotify";
import { previewProjectSound, setProjectNotify, unmuteProject } from "../../projectNotifyActions";
import { LEVEL_ICON } from "../../projectNotifyIcons";
import { whenInSentence } from "../../sendLater/time";
import { rowProps } from "../../settings-registry";
import { useAppStore } from "../../store/app";
import { useSettingsStore } from "../../store/settings";
import { displayNameForProjectName } from "../ProjectNameDisplay";
import { SettingsSection } from "../SettingsSection";
import { SettingsSelect } from "../SettingsSelect";
import { ICON_ACTION, TEXT_ACTION } from "../ui/buttons";
import { ProjectSoundPicker } from "./ProjectSoundPicker";

// Every project made quieter or given its own sound on this computer, to
// review and change in one place. Each is set from its menu in the sidebar.
export function ProjectNotifySection() {
  const tr = useCoreText();
  const map = useSettingsStore((s) => s.projectNotify);
  const projects = useAppStore((s) => s.projects);
  const entries = Object.entries(map ?? {});
  const now = useNow(entries.some(([, p]) => isMuted(p, Date.now())), 30_000);
  const row = rowProps("notifications.projects");
  const rows = entries
    .map(([name, policy]) => {
      const project = projects.find((p) => p.name === name);
      return { name, policy, project, label: displayNameForProjectName(name, projects) };
    })
    .sort((a, b) => a.label.localeCompare(b.label));

  return (
    <SettingsSection id={row.id} title={row.label} description={row.description}>
      {rows.length === 0 ? (
        <p className="px-4 py-3 text-[12px] text-[var(--text-muted)]">
          {tr("advanced:noneYetRightClickAProjectIn")}
        </p>
      ) : (
        rows.map(({ name, policy, project, label }) => {
          const target = { name, original: project?.parentName ?? null };
          const Icon = LEVEL_ICON[effectiveLevel(policy, now)];
          const muted = isMuted(policy, now);
          return (
            <div key={name} className="flex items-center gap-3 border-b border-[var(--border)] px-4 py-2.5 last:border-b-0">
              <Icon size={13} strokeWidth={1.75} className="shrink-0 text-[var(--text-muted)]" />
              <div className="min-w-0 flex-1">
                <div className={`truncate text-[13px] ${project ? "text-[var(--text-primary)]" : "text-[var(--text-muted)]"}`}>
                  {label}
                </div>
                {muted && (
                  <div className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                    {tr("advanced:mutedUntil")} {whenInSentence(policy.mutedUntil!, now)}
                    <button type="button" onClick={() => unmuteProject(target)} className={TEXT_ACTION}>
                      {tr("advanced:unmute")}
                    </button>
                  </div>
                )}
              </div>
              <SettingsSelect
                value={policy.level ?? "all"}
                aria-label={`${label}: notifications`}
                onChange={(e) => setProjectNotify(target, { level: e.target.value as ProjectNotifyLevel })}
              >
                {LEVELS.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.label}
                  </option>
                ))}
              </SettingsSelect>
              <ProjectSoundPicker target={target} value={policy.sound} label={label} />
              <button
                type="button"
                title={tr("advanced:play")}
                aria-label={tr("advanced:playLabelSSound", { label })}
                onClick={() => previewProjectSound(policy.sound)}
                className={ICON_ACTION}
              >
                <Play size={12} strokeWidth={2} />
              </button>
              <button
                type="button"
                title={target.original ? tr("advanced:sameAsTheProjectItWasCopied") : tr("advanced:backToNormal")}
                aria-label={tr("advanced:resetLabel", { label })}
                onClick={() => setProjectNotify(target, null)}
                className={ICON_ACTION}
              >
                <RotateCcw size={12} strokeWidth={1.75} />
              </button>
            </div>
          );
        })
      )}
    </SettingsSection>
  );
}
