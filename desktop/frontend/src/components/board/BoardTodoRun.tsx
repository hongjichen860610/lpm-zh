import { useCoreText } from "../../i18n";
import { useState } from "react";
import { ChevronDown, Copy, Folder, Play } from "lucide-react";
import { agentName } from "../../agentHandoff";
import { runBoardTodo } from "../../boardTasks";
import { useLastTodoAgent } from "../../hooks/useLastTodoAgent";
import type { TodoPlace } from "../../todoRun";
import type { Todo } from "../../todos";
import { TodoAgentMenu } from "../todos/TodoAgentMenu";
import { ContextMenuItem } from "../ui/ContextMenuItem";
import { choiceClass } from "./boardChoice";

/** Run it, as dropping it on Working does, with a menu for another agent or
 *  another place to run it. */
export function BoardTodoRun({ todo }: { todo: Todo }) {
  const tr = useCoreText();
  const last = useLastTodoAgent();
  const [open, setOpen] = useState(false);
  const run = (agent = last, place?: TodoPlace) => {
    setOpen(false);
    void runBoardTodo(todo, agent, place);
  };
  return (
    <TodoAgentMenu
      open={open}
      onClose={() => setOpen(false)}
      current={last}
      onPick={run}
      anchor={(ref) => (
        <div ref={ref} className="flex items-stretch gap-1">
          <button
            type="button"
            className={choiceClass(false)}
            title={tr("workflow:startAgentOnItInItsOwn", { agent: agentName(last) })}
            onClick={() => run()}
          >
            <Play size={9} fill="currentColor" aria-hidden />
            {tr("workflow:runIt")}
          </button>
          <button
            type="button"
            className={`${choiceClass(false)} px-1`}
            aria-label={tr("workflow:chooseTheAgentAndWhereItRuns")}
            aria-haspopup="menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <ChevronDown size={11} aria-hidden />
          </button>
        </div>
      )}
    >
      <ContextMenuItem
        label={tr("workflow:runInADuplicate")}
        description={tr("workflow:aFullCopyUncommittedChangesToo")}
        icon={<Copy size={13} strokeWidth={1.5} />}
        onClick={() => run(last, "copy")}
      />
      <ContextMenuItem
        label={tr("workflow:runInTheProjectItself")}
        description={tr("workflow:aNewTabThereWithNoCopy")}
        icon={<Folder size={13} strokeWidth={1.5} />}
        onClick={() => run(last, "here")}
      />
    </TodoAgentMenu>
  );
}
