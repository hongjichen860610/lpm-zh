import { useCoreText } from "../../i18n";
import { useEffect, useState } from "react";
import { Globe } from "lucide-react";
import { SitesCheck } from "../../../bridge/commands";
import { EventsOn } from "../../../bridge/runtime";
import { MACHINE } from "../../i18n/machineLabels";
import { SITES_EVENT, siteProjectKey } from "../../sites";
import { useSitesPage } from "../../hooks/useSitesPage";
import { useAppStore } from "../../store/app";
import { displayNameForProjectName } from "../ProjectNameDisplay";
import { ProjectSubpage } from "../project-detail/ProjectSubpage";
import { BetaBadge } from "../ui/BetaBadge";
import type { PageBack } from "../ui/PageHeader";
import { BTN_SECONDARY_SM } from "../ui/buttons";
import { AgentBrowserSection } from "./AgentBrowserSection";
import { SitesActivity } from "./SitesActivity";
import { SitesList } from "./SitesList";
import { StopEverythingBox } from "./StopEverythingBox";

// A project's Browser & sign-ins: the browser its agents use, the sites they
// can sign in to, what happened lately, and a way to stop it all.
export function SitesPage({
  projectName,
  visible = true,
  back,
}: {
  projectName: string;
  /** False while its project is kept open behind another. */
  visible?: boolean;
  back: PageBack;
}) {
  const tr = useCoreText();
  const { data, error, refresh } = useSitesPage(projectName, visible);
  const owner = data?.browser.project ?? projectName;
  const projects = useAppStore((s) => s.projects);
  const nameOf = (name: string) =>
    displayNameForProjectName(siteProjectKey(name, projectName), projects);
  const machine = data?.machine ?? "";
  const canCheck =
    !machine &&
    data?.browser.mode === "lpm" &&
    !!data.browser.running &&
    data.sites.some((s) => s.url);
  const [checking, setChecking] = useState(false);

  useEffect(
    () =>
      checking ? EventsOn(SITES_EVENT, () => setChecking(false)) : undefined,
    [checking],
  );

  return (
    <ProjectSubpage
      back={back}
      title={tr("connected:browserSignIns")}
      icon={Globe}
      badge={<BetaBadge />}
      description={
        machine
          ? tr("connected:agentsOnHostSignInWithoutEver", { host: machine, machine, local: MACHINE.thisMachine })
          : tr("connected:agentsSignInToWebsitesWithoutEver")
      }
      actions={
        canCheck ? (
          <button
            type="button"
            className={BTN_SECONDARY_SM}
            disabled={checking}
            onClick={() => {
              setChecking(true);
              void SitesCheck(projectName);
            }}
          >
            {checking ? tr("connected:checking") : tr("connected:checkSitesNow")}
          </button>
        ) : undefined
      }
    >
      {error && (
        <p className="mb-4 text-[12px] text-[var(--accent-red)]">{error}</p>
      )}
      {data && (
        <div className="flex flex-col gap-8">
          <AgentBrowserSection
            project={owner}
            name={nameOf(owner)}
            family={data.family}
            info={data.browser}
            onServer={!!machine}
            onChanged={() => void refresh()}
          />
          <SitesList
            project={owner}
            nameOf={nameOf}
            rows={data.sites}
            projects={data.projects}
            touchId={data.touchId}
            myChrome={data.browser.mode === "my-chrome"}
            onServer={!!machine}
          />
          <SitesActivity name={nameOf(owner)} activity={data.activity} />
          <StopEverythingBox />
        </div>
      )}
    </ProjectSubpage>
  );
}
