import { i18n } from "../i18n";
import { useState } from "react";
import { GenerateCommitSplit, GitCommit, GitMergeState, GitPush } from "../../bridge/commands";
import { commitGroups, type CommitGroup } from "../commitSplit";
import { DEFAULT_PUSH_CONFIG, pushFlags } from "../gitOptions";
import { pullAndPush, toastPushError } from "../gitPushErrors";
import { toast } from "../notifications/toast";
import { getSettings } from "../store/settings";
import { aiLimitStop, type AIRetry } from "../aiLimit";
import { aiLimitAutoRetry, toastAIError } from "../aiLimitToast";
import { isCanceledError, type AIGeneration } from "./useAIGeneration";
import { aiRunPick, type AIPicker } from "./useAIPicker";

export interface CommitSplit {
  groups: CommitGroup[] | null;
  busy: false | "commit" | "push";
  setGroups: (groups: CommitGroup[] | null) => void;
  /** Asks the AI for a split of `files`. One group comes back as a message
   *  for the plain commit instead. `retry` is a run after a limit. */
  plan: (files: string[], task: string, onSingle: (message: string) => void, retry?: AIRetry) => Promise<void>;
  /** Commits every group in order. True once all of them landed. */
  commitAll: (andPush: boolean) => Promise<boolean>;
}

export function useCommitSplit(
  projectName: string,
  projectPath: string,
  gen: AIGeneration,
  ai: AIPicker,
): CommitSplit {
  const [groups, setGroups] = useState<CommitGroup[] | null>(null);
  const [busy, setBusy] = useState<false | "commit" | "push">(false);

  const plan: CommitSplit["plan"] = async (files, task, onSingle, retry) => {
    const merge = await GitMergeState(projectPath).catch(() => null);
    if (merge?.merging) {
      toast.error(i18n.t("git:finishMerge"));
      return;
    }
    const pick = aiRunPick(ai, retry);
    if (pick.account) gen.onAccount(pick.account);
    try {
      const planned = ((await gen.run((genId) =>
        GenerateCommitSplit(projectName, projectPath, pick.cli, pick.model, pick.effort, pick.fast, files, task, genId),
      )) ?? []) as CommitGroup[];
      if (planned.length === 1) {
        onSingle(planned[0].message);
        toast(i18n.t("git:oneGroup"));
      } else if (planned.length > 1) {
        setGroups(planned);
      }
    } catch (err) {
      if (isCanceledError(err)) return;
      const again = (r: AIRetry) => void plan(files, task, onSingle, r);
      const stop = aiLimitStop(err);
      const auto = stop && !retry ? aiLimitAutoRetry(stop, ai.aiCLIs) : null;
      if (auto) again(auto);
      else toastAIError(err, i18n.t("git:splitError", { error: String(err) }), { installed: ai.aiCLIs, retry: again });
    }
  };

  const commitAll: CommitSplit["commitAll"] = async (andPush) => {
    if (!groups || busy) return false;
    setBusy("commit");
    try {
      const total = groups.length;
      const result = await commitGroups(groups, (message, files) => GitCommit(projectPath, message, files));
      if (result.error !== undefined) {
        setGroups(groups.slice(result.done));
        toast.error(
          result.done > 0
            ? i18n.t("git:partial", { done: result.done, total, error: result.error })
            : i18n.t("git:commitError", { error: result.error }),
        );
        return false;
      }
      if (!andPush) {
        toast.success(i18n.t("git:splitDone", { commits: i18n.t("git:commitCount", { count: total }) }));
        return true;
      }
      setBusy("push");
      try {
        await GitPush(projectPath, pushFlags(getSettings().gitPush ?? DEFAULT_PUSH_CONFIG));
        toast.success(i18n.t("git:splitPushed", { commits: i18n.t("git:commitCount", { count: total }) }));
      } catch (err) {
        toastPushError(err, i18n.t("git:splitPushError", { commits: i18n.t("git:commitCount", { count: total }), error: String(err) }), {
          pullAndPush: () => void pullAndPush(projectPath),
        });
      }
      return true;
    } finally {
      setBusy(false);
    }
  };

  return { groups, busy, setGroups, plan, commitAll };
}
