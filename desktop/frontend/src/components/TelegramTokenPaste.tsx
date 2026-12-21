import { useCoreText } from "../i18n";
import { useState } from "react";
import { findBotToken } from "../telegramLinks";

// Where BotFather's reply goes. Anything holding a bot token will do; the
// moment one shows up lpm checks it, so there's no button to press.
export function TelegramTokenPaste({
  onToken,
  busy,
  autoFocus,
}: {
  onToken: (token: string) => void;
  busy: boolean;
  autoFocus?: boolean;
}) {
  const tr = useCoreText();
  const [text, setText] = useState("");
  const [tried, setTried] = useState<string | null>(null);
  const token = findBotToken(text);
  const problem = text.trim() && !token ? tr("connected:thatDoesnTLookLikeBotfatherS") : "";

  const change = (next: string) => {
    setText(next);
    const found = findBotToken(next);
    if (found && found !== tried) {
      setTried(found);
      onToken(found);
    }
  };

  return (
    <div className="space-y-1.5">
      <textarea
        rows={2}
        value={text}
        autoFocus={autoFocus}
        disabled={busy}
        onChange={(e) => change(e.target.value)}
        placeholder={tr("connected:pasteBotfatherSReplyHere")}
        aria-label={tr("connected:botfatherSReply")}
        autoComplete="off"
        spellCheck={false}
        className="block w-full resize-none rounded-lg border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-[13px] text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] focus:border-[var(--accent-cyan)]/60 disabled:opacity-60"
      />
      <p className="min-h-[16px] text-[11.5px] text-[var(--text-muted)]">
        {busy ? tr("connected:checkingTheTokenWithTelegram") : problem}
      </p>
    </div>
  );
}
