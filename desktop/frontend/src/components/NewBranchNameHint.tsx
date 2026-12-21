import { useCoreText } from "../i18n";
import { main } from "../../bridge/models";

interface NewBranchNameHintProps {
  slug: string;
  existing: main.Branch | null;
  current: boolean;
  onSwitch: () => void;
}

const code = "font-mono text-[11px]";

// What the typed name becomes, or the branch it would collide with.
export function NewBranchNameHint({ slug, existing, current, onSwitch }: NewBranchNameHintProps) {
  const tr = useCoreText();
  if (!slug) return null;
  if (current) {
    return (
      <p className="mt-1.5 text-[11px] text-[var(--accent-red-text)]">
        {tr("git:alreadyOn")} <code className={code}>{slug}</code>.
      </p>
    );
  }
  if (existing) {
    return (
      <p className="mt-1.5 text-[11px] text-[var(--accent-red-text)]">
        <code className={code}>{slug}</code> {tr("git:exists")}{existing.remote ? tr("git:atRemote", { remote: existing.remote }) : ""} ·{" "}
        <button
          type="button"
          onClick={onSwitch}
          className="font-medium underline-offset-2 hover:underline"
        >
          {tr("git:switchTo")}
        </button>
      </p>
    );
  }
  return (
    <p className="mt-1.5 text-[11px] text-[var(--text-muted)]">
      {tr("git:willCreate")} <code className={`${code} text-[var(--text-secondary)]`}>{slug}</code>
    </p>
  );
}
