import { useCoreText } from "../../i18n";
import { VideoClearKey, VideoSetKey } from "../../../bridge/commands";
import { useSpeechPriceUnit } from "../../hooks/useSpeechPricing";
import { pricePer, WHISPER_CENTS_PER_MINUTE } from "../../speech";
import { OpenAIKeyField } from "../OpenAIKeyField";
import { SettingsRow } from "../SettingsRow";
import { NeededNote } from "../speech/NeededNote";

// A Google voice doesn't say when each word is spoken, and a video's clicks
// land on the words. OpenAI's Whisper times them with videos' OpenAI key, in
// any language; without one, the local voice's transcriber does, in English.
export function VideoTimingRow({
  openaiKey,
  localVoiceReady,
  onChange,
}: {
  openaiKey: boolean | null;
  localVoiceReady: boolean | null;
  onChange: () => void;
}) {
  const tr = useCoreText();
  const unit = useSpeechPriceUnit();
  const description =
    openaiKey === null ? (
      "Checking…"
    ) : openaiKey ? (
      `Whisper times the words with your OpenAI key, in any language · ${pricePer(WHISPER_CENTS_PER_MINUTE, unit)}`
    ) : localVoiceReady ? (
      "Timed on this Mac, English only. An OpenAI key times every language"
    ) : localVoiceReady === null ? (
      "An OpenAI key times the words in any language, or the local voice in English"
    ) : (
      <NeededNote>{tr("interface:anOpenaiKeyOrTheLocalVoice")}</NeededNote>
    );

  return (
    <SettingsRow label={tr("interface:wordTiming")} description={description}>
      <OpenAIKeyField
        saved={openaiKey}
        label={tr("interface:openaiApiKey")}
        onSave={(key) => VideoSetKey("openai", key).then(onChange)}
        onClear={() => VideoClearKey("openai").then(onChange)}
      />
    </SettingsRow>
  );
}
