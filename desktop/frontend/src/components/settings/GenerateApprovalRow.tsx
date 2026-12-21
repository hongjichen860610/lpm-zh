import { i18n, useCoreText } from "../../i18n";
import { useEffect, useState } from "react";
import type { GenerateApprovalMode } from "../../generate";
import { isPeerName, prefixName } from "../../peer/markers";
import { rowProps } from "../../settings-registry";
import { toast } from "../../notifications/toast";
import { useAppStore } from "../../store/app";
import { displayNameForProjectName } from "../ProjectNameDisplay";
import { SettingsRow } from "../SettingsRow";
import { SegmentButton } from "./SegmentButton";
import { useSettingsTarget } from "./settingsTarget";

const MODES: { mode: GenerateApprovalMode; label: string; hint: string }[] = [
  {
    mode: "each",
    get label() { return i18n.t("advanced:askEachTime"); },
    get hint() { return i18n.t("advanced:lpmShowsThePromptModelAndCost"); },
  },
  {
    mode: "project",
    get label() { return i18n.t("advanced:askOncePerProject"); },
    get hint() { return i18n.t("advanced:theFirstRequestInAProjectAsks"); },
  },
  {
    mode: "always",
    get label() { return i18n.t("advanced:alwaysAllow"); },
    get hint() { return i18n.t("advanced:agentsMakeFilesWithoutAskingUpTo"); },
  },
];

// How lpm answers an agent's `lpm generate`, and the projects already allowed.
export function GenerateApprovalRow() {
  const tr = useCoreText();
  const { machine, settings, update, commands } = useSettingsTarget();
  const mode = settings.generateApproval ?? "project";
  const current = MODES.find((m) => m.mode === mode) ?? MODES[1];
  const [allowed, setAllowed] = useState<string[]>([]);
  const unattended = machine.kind === "peer" && !machine.attended;
  const projects = useAppStore((s) => s.projects);
  // A connected computer lists its projects by its own names.
  const nameOf = (project: string) =>
    displayNameForProjectName(
      machine.kind === "peer" && !isPeerName(project) ? prefixName(machine.slug, project) : project,
      projects,
    );

  useEffect(() => {
    commands.generate
      .allowedProjects()
      .then(setAllowed)
      .catch(() => setAllowed([]));
  }, [commands, mode]);

  const forget = () =>
    commands.generate
      .forgetProjects()
      .then(() => setAllowed([]))
      .catch((err) => toast.error(tr("advanced:couldnTForgetTheProjects"), { description: String(err) }));

  const hint = unattended && mode !== "always"
    ? tr("advanced:nobodySitsAtMachineToAnswerSo", { machine: machine.name })
    : current.hint;

  return (
    <SettingsRow
      {...rowProps("generate.approval")}
      description={hint}
      stacked
      below={
        mode === "project" && allowed.length > 0 ? (
          <p className="mt-1 text-[11px] text-[var(--text-muted)]">
            {tr("advanced:allowed")} {allowed.map(nameOf).join(", ")}.{" "}
            <button
              type="button"
              onClick={() => void forget()}
              className="text-[var(--text-secondary)] underline underline-offset-2 hover:text-[var(--text-primary)]"
            >
              {tr("advanced:askAgainEverywhere")}
            </button>
          </p>
        ) : undefined
      }
    >
      <div className="flex w-fit flex-wrap rounded-lg border border-[var(--border)] bg-[var(--bg-primary)] p-0.5">
        {MODES.map((m) => (
          <SegmentButton
            key={m.mode}
            label={m.label}
            active={m.mode === mode}
            onClick={() => void update({ generateApproval: m.mode })}
          />
        ))}
      </div>
    </SettingsRow>
  );
}
