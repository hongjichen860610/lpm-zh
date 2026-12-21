import { i18n } from "./i18n";
import { firstLine } from "./autoPR";
import { toast } from "./notifications/toast";
import { GitPushRebasing } from "../bridge/commands";
import { commitChecked } from "./commitHook";
import { showCommitHookToast } from "./commitHookToast";
import { getSettings } from "./store/settings";
import { useAppStore } from "./store/app";
import { displayNameForProjectName } from "./components/ProjectNameDisplay";
import { DEFAULT_PUSH_CONFIG, pushFlags } from "./gitOptions";
import { aiLimitStop, type AIRetry } from "./aiLimit";
import { aiLimitAutoRetry, toastAIError } from "./aiLimitToast";
import type { ToastId } from "./notifications/types";

interface AutoCommitOptions {
  projectName: string;
  projectPath: string;
  paths: string[];
  andPush: boolean;
  /** Writes the message; `retry` is a run after a limit, on another account,
   *  agent or model. */
  generate: (retry?: AIRetry) => Promise<string>;
  /** Commit with `--no-verify`: only from a hook failure's Commit without hooks. */
  skipHooks?: boolean;
  // The agents installed where it runs, for the way on after a limit.
  installed?: Record<string, boolean>;
  // A retry: its toast, and the way it runs.
  id?: ToastId;
  retry?: AIRetry;
}

export async function runAutoCommit(opts: AutoCommitOptions): Promise<void> {
  const { projectName, projectPath, paths, andPush, generate } = opts;
  const shown = displayNameForProjectName(projectName, useAppStore.getState().projects);
  const title = i18n.t("git:autoProgress", { verb: andPush ? i18n.t("git:autoPushing") : i18n.t("git:autoCommitting"), project: shown });
  const steps = andPush ? 3 : 2;
  const by = opts.retry && `${opts.retry.account ? "on" : "with"} ${opts.retry.by}`;
  const writing = by ? i18n.t("git:writingWith", { by }) : i18n.t("git:writing");
  const id = toast.loading(title, { id: opts.id, description: writing, progress: { step: 0, steps } });
  try {
    const msg = (await generate(opts.retry))?.trim();
    if (!msg) throw new Error("empty commit message");
    toast.loading(title, { id, description: i18n.t("git:autoCommitting"), progress: { step: 1, steps } });
    const failure = await commitChecked({ cwd: projectPath, message: msg, files: paths, skipHooks: opts.skipHooks });
    if (failure) {
      showCommitHookToast(id, { projectName, message: msg, paths, failure }, (skipHooks) =>
        void runAutoCommit({ ...opts, id: undefined, retry: undefined, generate: async () => msg, skipHooks }),
      );
      return;
    }
    if (!andPush) {
      toast.success(i18n.t("git:projectCommitted", { project: shown }), { id, description: firstLine(msg) });
      return;
    }
    toast.loading(title, { id, description: i18n.t("git:pushBusy"), progress: { step: 2, steps } });
    const cfg = getSettings().gitPush ?? DEFAULT_PUSH_CONFIG;
    const rebased = (await GitPushRebasing(projectPath, pushFlags(cfg))) as boolean;
    toast.success(
      rebased
        ? i18n.t("git:rebased", { project: shown })
        : i18n.t("git:projectPushed", { project: shown }),
      { id, description: firstLine(msg) },
    );
  } catch (err) {
    const stop = aiLimitStop(err);
    const again = (retry: AIRetry) => void runAutoCommit({ ...opts, id, retry });
    const auto = stop && !opts.retry ? aiLimitAutoRetry(stop, opts.installed ?? {}) : null;
    if (auto) {
      again(auto);
      return;
    }
    toastAIError(err, i18n.t("git:autoError", { action: andPush ? i18n.t("git:commitAndPush") : i18n.t("git:commitVerb"), project: shown, error: err }), {
      id,
      installed: opts.installed,
      retry: again,
    });
  }
}
