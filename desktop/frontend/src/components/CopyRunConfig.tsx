import { useCoreText } from "../i18n";
import { ActionPicker } from "./ActionPicker";
import { ShellCommandInput } from "./ShellCommandInput";
import { InputComposer, type ComposerHistory } from "./InputComposer";
import { SegmentedControl } from "./ui/SegmentedControl";
import { HELPER_TEXT } from "./ui/fields";
import { flattenRunnableActions } from "../actionTree";
import type { ActionInfo, CopyOverride, CopyRunMode } from "../types";

const OPTIONS: { value: CopyRunMode; label: string }[] = [
  { value: "default", label: "git:default" },
  { value: "none", label: "git:nothing" },
  { value: "action", label: "git:action" },
  { value: "command", label: "git:command" },
];

interface CopyRunConfigProps {
  actions: ActionInfo[];
  override: CopyOverride | null;
  onChangeMode: (mode: CopyRunMode) => void;
  onPatchOverride: (patch: Partial<CopyOverride>) => void;
  // Same prompt affordances as the shared default's composer (history recall,
  // AI-edit), wired to this project.
  history?: ComposerHistory;
  aiCwd?: string;
}

export function CopyRunConfig({
  actions,
  override,
  onChangeMode,
  onPatchOverride,
  history,
  aiCwd,
}: CopyRunConfigProps) {
  const tr = useCoreText();
  const active: CopyRunMode = override ? override.mode : "default";
  const noActions = flattenRunnableActions(actions).length === 0;
  const options = OPTIONS.map((o) =>
    ({ ...o, label: tr(o.label), disabled: o.value === "action" && noActions }),
  );

  return (
    <div className="border-l border-[var(--border)] pl-3">
      <SegmentedControl
        value={active}
        options={options}
        onChange={onChangeMode}
        fullWidth
      />

      {override?.mode === "action" && (
        <ActionPicker
          actions={actions}
          value={override.actionName}
          onChange={(name) => onPatchOverride({ actionName: name })}
        />
      )}

      {override?.mode === "command" && (
        <div className="mt-2">
          <ShellCommandInput
            value={override.command}
            onChange={(value) => onPatchOverride({ command: value })}
            autoFocus
          />
        </div>
      )}

      {!override ? (
        <p className={`mt-2 ${HELPER_TEXT}`}>
          {tr("git:inherited")}
        </p>
      ) : override.mode === "none" ? (
        <p className={`mt-2 ${HELPER_TEXT}`}>{tr("git:noRun")}</p>
      ) : (
        <InputComposer
          defaultValue={override.prompt}
          onChange={(value) => onPatchOverride({ prompt: value })}
          placeholder={tr("git:agentPrompt")}
          history={history}
          aiCwd={aiCwd}
        />
      )}
    </div>
  );
}
