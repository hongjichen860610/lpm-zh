import { useCoreText } from "../i18n";
import { MessageSquare } from "lucide-react";
import type { PrReviewThreadsState } from "../hooks/usePrReviewThreads";
import { PrReviewThreadItem } from "./PrReviewThreadItem";

/** The PR card's review comments still waiting on an answer. */
export function PrReviewThreads({
  review,
  projectPath,
  number,
  site,
  onClose,
}: {
  review: PrReviewThreadsState;
  projectPath: string;
  number: number;
  site: string;
  onClose: () => void;
}) {
  const tr = useCoreText();
  const threads = review.open?.threads ?? [];
  if (threads.length === 0) return null;
  return (
    <section className="mt-3">
      <h3 className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-secondary)]">
        <MessageSquare size={12} className="text-[var(--text-muted)]" />
        {threads.length === 1 ? tr("git:oneComment") : tr("git:replyCount", { number: threads.length })}
      </h3>
      <ul className="-mr-1 flex max-h-64 flex-col gap-1.5 overflow-y-auto pr-1">
        {threads.map((thread) => (
          <PrReviewThreadItem
            key={thread.id}
            thread={thread}
            projectPath={projectPath}
            number={number}
            site={site}
            onResolved={review.drop}
            onReplied={review.reload}
            onClose={onClose}
          />
        ))}
      </ul>
    </section>
  );
}
