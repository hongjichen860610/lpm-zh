import { useCoreText } from "../../i18n";
import {
  FETCH_OPTIONS,
  PULL_STRATEGIES,
  PUSH_MODES,
  normalizeGitFetch,
  normalizeGitPull,
  normalizeGitPush,
  type GitFetchConfig,
  type GitPullConfig,
  type GitPushConfig,
  type PullStrategy,
  type PushMode,
} from "../../gitOptions";
import { rowProps } from "../../settings-registry";
import { SettingsRow } from "../SettingsRow";
import { SettingsSection } from "../SettingsSection";
import { SettingsSelect } from "../SettingsSelect";
import { Toggle } from "../ui/Toggle";
import { SettingsCheckbox } from "./SettingsCheckbox";
import { useRowReach, useSettingsTarget } from "./settingsTarget";

const CHECK_GRID = "grid grid-cols-2 gap-x-6 gap-y-2";

// Getting on the left and removing on the right, branches above tags.
const FETCH_ORDER: (keyof GitFetchConfig)[] = ["all", "prune", "tags", "pruneTags"];
const FETCH_CHOICES = FETCH_ORDER.flatMap((key) => FETCH_OPTIONS.filter((o) => o.key === key));

const PULL_DESCRIPTIONS: Record<PullStrategy, string> = {
  ff: "git:ffHelp",
  "ff-only": "git:onlyHelp",
  rebase: "git:rebaseHelp",
};

const PUSH_DESCRIPTIONS: Record<PushMode, string> = {
  default: "git:pushHelp",
  "force-with-lease":
    "git:leaseHelp",
};

// The defaults the Pull, Push and Fetch menus remember, kept as whole objects
// so a machine stores exactly what those menus would.
export function GitCommandsSection() {
  const tr = useCoreText();
  const { settings, update } = useSettingsTarget();
  const shows = useRowReach();
  const pull = normalizeGitPull(settings.gitPull);
  const push = normalizeGitPush(settings.gitPush);
  const fetchConfig = normalizeGitFetch(settings.gitFetch);

  const setPull = (patch: Partial<GitPullConfig>) => void update({ gitPull: { ...pull, ...patch } });
  const setPush = (patch: Partial<GitPushConfig>) => void update({ gitPush: { ...push, ...patch } });
  const setFetch = (patch: Partial<GitFetchConfig>) => void update({ gitFetch: { ...fetchConfig, ...patch } });

  return (
    <SettingsSection title={tr("git:commands")}>
      {shows("git.pullStrategy") && (
        <SettingsRow {...rowProps("git.pullStrategy", { description: tr(PULL_DESCRIPTIONS[pull.strategy]) })}>
          <SettingsSelect
            aria-label={tr("git:whenPull")}
            value={pull.strategy}
            onChange={(e) => setPull({ strategy: e.target.value as PullStrategy })}
          >
            {PULL_STRATEGIES.map((s) => (
              <option key={s} value={s}>
                {tr("git:pullStrategySetting." + s)}
              </option>
            ))}
          </SettingsSelect>
        </SettingsRow>
      )}
      {shows("git.pullAutostash") && (
        <SettingsRow {...rowProps("git.pullAutostash")}>
          <Toggle
            aria-label={tr("git:stashFirst")}
            enabled={pull.autostash}
            onChange={(autostash) => setPull({ autostash })}
          />
        </SettingsRow>
      )}
      {shows("git.pushMode") && (
        <SettingsRow {...rowProps("git.pushMode", { description: tr(PUSH_DESCRIPTIONS[push.mode]) })}>
          <SettingsSelect
            aria-label={tr("git:whenPush")}
            value={push.mode}
            onChange={(e) => setPush({ mode: e.target.value as PushMode })}
          >
            {PUSH_MODES.map((m) => (
              <option key={m} value={m}>
                {tr("git:pushModeSetting." + m)}
              </option>
            ))}
          </SettingsSelect>
        </SettingsRow>
      )}
      {shows("git.pushTags") && (
        <SettingsRow {...rowProps("git.pushTags")}>
          <Toggle aria-label={tr("git:includeTags")} enabled={push.tags} onChange={(tags) => setPush({ tags })} />
        </SettingsRow>
      )}
      {shows("git.skipHooks") && (
        <SettingsRow {...rowProps("git.skipHooks")} stacked>
          <div role="group" aria-label={tr("git:skipGitHooks")} className={CHECK_GRID}>
            <SettingsCheckbox
              label={tr("git:whenPush")}
              title="git push --no-verify"
              checked={push.noVerify}
              onChange={(noVerify) => setPush({ noVerify })}
            />
            <SettingsCheckbox
              label={tr("git:whenPull")}
              title="git pull --no-verify"
              checked={pull.noVerify}
              onChange={(noVerify) => setPull({ noVerify })}
            />
          </div>
        </SettingsRow>
      )}
      {shows("git.fetchOptions") && (
        <SettingsRow {...rowProps("git.fetchOptions")} stacked>
          <div role="group" aria-label={tr("git:whenFetch")} className={CHECK_GRID}>
            {FETCH_CHOICES.map((o) => (
              <SettingsCheckbox
                key={o.key}
                label={tr("git:fetchOption." + o.key)}
                title={`git fetch ${o.flag}`}
                checked={fetchConfig[o.key]}
                onChange={(on) => setFetch({ [o.key]: on })}
              />
            ))}
          </div>
        </SettingsRow>
      )}
    </SettingsSection>
  );
}
