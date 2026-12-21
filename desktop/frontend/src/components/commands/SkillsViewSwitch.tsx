import { i18n, useCoreText } from "../../i18n";
import { SegmentedControl } from "../ui/SegmentedControl";
import { useSkillsTabView, type SkillsTabView } from "./skillsTabView";

const OPTIONS = [
  { value: "skills", get label() { return i18n.t("workspace:skillsAlt"); } },
  { value: "mcp", get label() { return i18n.t("workspace:mcpServers"); } },
] as const satisfies readonly { value: SkillsTabView; label: string }[];

// The Skills tab's title, as the switch between its skills and MCP servers.
// Outside the tab it's the plain title.
export function SkillsViewSwitch() {
  const tr = useCoreText();
  const tab = useSkillsTabView();
  if (!tab) return <p className="text-[13px] font-semibold text-[var(--text-primary)]">{tr("workspace:skillsAlt")}</p>;
  return (
    <SegmentedControl
      value={tab.view}
      options={OPTIONS}
      onChange={tab.setView}
      variant="subtle"
      ariaLabel={tr("workspace:showSkillsOrMcpServers")}
      className="w-fit"
    />
  );
}
