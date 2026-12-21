import { i18n } from "./index";
import en from "./locales/en/workflow.json";

const keys = [
  "jobGiveThisAutomationAName",
  "jobAStandaloneAutomationCanTRunAnAction",
  "jobACheckAfterTheRunIsnTAvailable",
  "jobChooseAnActionToRun",
  "jobEnterACommandToRun",
  "jobEnterAPromptToRun",
  "jobChooseWhereToSendThisAutomationSResults",
  "jobPickAValidTime",
  "jobPickAValidTimeForTheEndOf",
  "jobTheWindowHasToEndAfterItStarts",
  "jobThatSMoreRunsThanTheWindowHas",
  "jobKeepTheTimesAtLeast5MinutesApart",
  "jobPickAtLeastOneDay",
  "jobPickAtLeastOneDate",
  "jobPickADate",
  "jobThatDateHasAlreadyPassed",
  "jobTheIntervalMustBeAtLeast1",
  "jobTheIntervalMustBeAtLeast5Minutes",
  "jobTheLongestGapHasToBeAtLeast",
  "jobPickValidTimesForTheWindow",
  "jobAnAgentFinishingCanStartAPromptOr",
  "jobAnEmailStartsOneRunPickTheProjects",
  "jobPickTheLabelAnIssueGets",
  "jobALinearIssueStartsOneRunPickThe",
  "jobDaily",
  "jobWeekly",
  "jobMonthly",
  "jobInterval",
  "jobOnce",
  "jobManual",
  "jobCiFails",
  "jobAServiceCrashes",
  "jobAnAgentFinishes",
  "jobAPrGetsAReview",
  "jobAPrIsOpened",
  "jobAnEmailArrives",
  "jobAnIssueGetsALabel",
  "jobAnIssueIsAssignedToMe",
  "jobOncePerReview",
  "jobOncePerPr",
  "jobOncePerEmail",
  "jobOncePerIssue",
  "jobOncePerCommit",
  "jobOnceADay",
] as const;

const jobKeys = new Map<string, string>(keys.map((key) => [en[key], "workflow:" + key]));

export function jobText(text: string) {
  const key = jobKeys.get(text);
  return key ? i18n.t(key) : text;
}

export function jobOption<T extends { label: string }>(option: T) {
  return { ...option, label: jobText(option.label) };
}
