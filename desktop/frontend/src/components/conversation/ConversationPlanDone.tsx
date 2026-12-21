import { useCoreText } from "../../i18n";
import type { Todo } from "../../conversation/types";
import { ConversationFoldRow } from "./ConversationFoldRow";
import { ConversationPlanHeading } from "./ConversationPlanHeading";
import { ConversationPlanItems } from "./ConversationPlanItems";
import { SURFACE, useFold } from "./conversationScope";

// Kept by the list's entry, which the live turn's pinned list and the finished
// turn's row share, so one opened while the agent worked stays open after.
export function ConversationPlanDone({ id, todos }: { id: string; todos: Todo[] }) {
  const tr = useCoreText();
  const [shown, toggle] = useFold(`plan:${id}`);
  return (
    <section aria-label={tr("terminal:plan")} className={`overflow-hidden rounded-xl ${SURFACE}`}>
      <ConversationFoldRow open={shown} onToggle={toggle}>
        <ConversationPlanHeading done={todos.length} total={todos.length} />
      </ConversationFoldRow>
      {shown && (
        <div className="px-3 pb-2.5 pt-0.5">
          <ConversationPlanItems todos={todos} />
        </div>
      )}
    </section>
  );
}
