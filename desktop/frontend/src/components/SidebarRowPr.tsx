import { BrowserOpenURL } from "../../bridge/runtime";
import { useCoreText } from "../i18n";
import { prWords } from "../gitForge";
import { prLook } from "../prLook";
import type { PullRequestInfo } from "../types";

interface SidebarRowPrProps {
  pr: PullRequestInfo;
  // At a line's right end it reads as a small outlined chip.
  chip: boolean;
  stateWord: boolean;
  // The sidebar's row opens it on a click; the Row builder's copy stays still.
  opens: boolean;
  // In place of its state's colour, and a line under its title on hover.
  color?: string;
  note?: string;
}

function prTextColor(pr: PullRequestInfo): string {
  if (pr.state === "MERGED") return "var(--accent-purple-text)";
  if (pr.state === "CLOSED") return "var(--accent-red-text)";
  if (pr.isDraft) return "var(--accent-gray-text)";
  return "var(--accent-green-text)";
}

/** A row's pull request: its number in its state's colour. */
export function SidebarRowPr({ pr, chip, stateWord, opens, color, note }: SidebarRowPrProps) {
  const tr = useCoreText();
  const look = prLook(pr);
  const words = prWords(pr);
  const state = tr("git:prStateLabel." + look.label.toLowerCase());
  const text = words.ref(pr.number) + (stateWord ? " " + state : "");
  const className = `shrink-0 font-semibold tabular-nums ${
    chip ? "inline-flex h-4 items-center rounded border border-current px-1 leading-none" : ""
  }`;
  const style = { color: color ?? prTextColor(pr) };
  const title = state + ": " + pr.title + (note ? "\n" + note : "");
  if (!opens) {
    return (
      <span className={className} style={style} title={title}>
        {text}
      </span>
    );
  }
  const quiet = (e: React.SyntheticEvent) => e.stopPropagation();
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        BrowserOpenURL(pr.url);
      }}
      onPointerDown={quiet}
      onDoubleClick={quiet}
      title={title}
      aria-label={tr("git:openRequestOn", { noun: words.noun, ref: words.ref(pr.number), site: words.site })}
      className={`${className} cursor-pointer hover:underline`}
      style={style}
    >
      {text}
    </button>
  );
}
