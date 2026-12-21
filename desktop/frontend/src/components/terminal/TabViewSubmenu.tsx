import { useCoreText } from "../../i18n";
import { Check, MessageSquare } from "lucide-react";
import { agentTabViewChordLabel, setAgentTabView, useAgentTabView } from "../../conversation/agentTabView";
import { CHAT_DENSITIES, showChatDensity, useChatDensity } from "../../conversation/chatDensity";
import { CHAT_VIEWS, showChatView, useChatView } from "../../conversation/chatView";
import type { ChatDensity, ChatView } from "../../store/settings";
import { ContextMenuItem } from "../ui/ContextMenuItem";
import { ContextMenuSeparator } from "../ui/ContextMenuSeparator";
import { ContextMenuSubmenu } from "../ui/ContextMenuSubmenu";

const tick = (on: boolean) => <Check size={11} className={on ? "" : "opacity-0"} />;

// "View" on a Claude Code, Codex or OpenCode tab: its terminal, or its conversation, and
// how much of the work and how tight the conversation draws.
export function TabViewSubmenu({ onClose }: { onClose: () => void }) {
  const tr = useCoreText();
  const view = useAgentTabView();
  const chatView = useChatView();
  const density = useChatDensity();
  const pick = (next: "terminal" | "conversation") => {
    setAgentTabView(next);
    onClose();
  };
  const pickView = (next: ChatView) => {
    showChatView(next);
    onClose();
  };
  const pickDensity = (next: ChatDensity) => {
    showChatDensity(next);
    onClose();
  };
  return (
    <ContextMenuSubmenu label={tr("terminal:view")} icon={<MessageSquare size={12} />}>
      <div className="min-w-40">
        <ContextMenuItem
          label={tr("terminal:terminal")}
          icon={tick(view === "terminal")}
          checked={view === "terminal"}
          onClick={() => pick("terminal")}
        />
        <ContextMenuItem
          label={tr("terminal:chat")}
          icon={tick(view === "conversation")}
          checked={view === "conversation"}
          shortcut={agentTabViewChordLabel()}
          onClick={() => pick("conversation")}
        />
        <ContextMenuSeparator />
        {CHAT_VIEWS.map((option) => (
          <ContextMenuItem
            key={option}
            label={tr("terminal:view_" + option)}
            icon={tick(chatView === option)}
            checked={chatView === option}
            onClick={() => pickView(option)}
          />
        ))}
        <ContextMenuSeparator />
        {CHAT_DENSITIES.map((option) => (
          <ContextMenuItem
            key={option}
            label={tr("terminal:view_" + option)}
            icon={tick(density === option)}
            checked={density === option}
            onClick={() => pickDensity(option)}
          />
        ))}
      </div>
    </ContextMenuSubmenu>
  );
}
