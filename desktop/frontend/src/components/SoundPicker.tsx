import { useCoreText } from "../i18n";
import { Play, FolderOpen } from "lucide-react";
import { PlaySoundPreview, PickAudioFile } from "../../bridge/commands";
import { basename, isRootedPath } from "../path";
import { SettingsSelect } from "./SettingsSelect";

const ICON_BTN =
  "flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[var(--border)] text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-active)] disabled:opacity-40";

export function SoundPicker({
  value,
  sounds,
  event,
  local = true,
  onChange,
}: {
  value: string;
  sounds: string[];
  event: "done" | "waiting" | "error";
  /// The sounds are this machine's, so they can be previewed here and a file
  /// on its disk picked.
  local?: boolean;
  onChange: (value: string) => void;
}) {
  const tr = useCoreText();
  const isPath = isRootedPath(value);
  const silent = value === "none" || value === "";

  // A button, not a <select> option: opening the native dialog from inside a
  // select's change handler deadlocks the WKWebView.
  const chooseFile = async () => {
    const picked = await PickAudioFile();
    if (picked) onChange(picked);
  };

  return (
    <div className="flex items-center gap-1.5">
      <SettingsSelect
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={tr("advanced:channel_sound")}
        className="max-w-[150px] truncate"
        title={isPath ? value : undefined}
      >
        <option value="chime">{tr("interface:chimeDefault")}</option>
        <option value="none">{tr("workflow:none")}</option>
        {isPath && <option value={value}>{basename(value) || value} {tr("interface:file")}</option>}
        {sounds.map((name) => (
          <option key={name} value={name}>
            {name}
          </option>
        ))}
      </SettingsSelect>
      {local && (
        <>
          <button type="button" aria-label={tr("advanced:chooseAudioFile")} title={tr("advanced:chooseAudioFile")} onClick={() => void chooseFile()} className={ICON_BTN}>
            <FolderOpen size={13} />
          </button>
          <button
            type="button"
            aria-label={tr("interface:previewSound")}
            title={tr("workspace:preview")}
            disabled={silent}
            onClick={() => void PlaySoundPreview(value, event)}
            className={ICON_BTN}
          >
            <Play size={13} />
          </button>
        </>
      )}
    </div>
  );
}
