import { i18n, useCoreText } from "../i18n";
import { useAppStore } from "../store/app";
import { answerOrgAccountQuestion, useOrgAccountQuestion, type OrgAccountUse } from "../store/orgAccountQuestion";
import type { ProjectInfo } from "../types";
import { displayNameForProjectName } from "./ProjectNameDisplay";
import { ConfirmDialog } from "./ui/ConfirmDialog";

function wording(use: OrgAccountUse, name: string, projects: ProjectInfo[]): { title: string; confirm: string } {
  switch (use.kind) {
    case "project":
      return {
        title: i18n.t("workspace:orgProject", { name, project: displayNameForProjectName(use.projectName, projects) }),
        confirm: i18n.t("workspace:orgUse", { name }),
      };
    case "tab":
      return { title: i18n.t("workspace:orgChat", { name }), confirm: i18n.t("workspace:orgContinue", { name }) };
    case "automation":
      return { title: i18n.t("workspace:orgRun", { name }), confirm: i18n.t("workspace:orgRunOn", { name }) };
  }
}

/** Asked before a project, one conversation or an automation goes onto an
 *  account an organization may pay for: one click in a menu shouldn't put
 *  personal work on the company's bill. */
export function ClaudeOrgAccountQuestion() {
  const tr = useCoreText();
  const question = useOrgAccountQuestion((s) => s.question);
  const projects = useAppStore((s) => s.projects);
  if (!question) return null;

  const name = question.account;
  const { title, confirm } = wording(question.use, name, projects);

  return (
    <ConfirmDialog
      open
      title={title}
      body={
        <>
          <p>
            <span className="font-medium text-[var(--text-primary)]">{name}</span> {tr("workspace:orgBilling")}
          </p>
          <p className="mt-2 text-xs text-[var(--text-muted)]">
            {tr("workspace:orgOff")}
          </p>
        </>
      }
      confirmLabel={confirm}
      onConfirm={() => answerOrgAccountQuestion(true)}
      onCancel={() => answerOrgAccountQuestion(false)}
    />
  );
}
