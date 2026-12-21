import { i18n, useCoreText } from "../../i18n";
import { Download, Share } from "lucide-react";
import { RevealInFinder } from "../../../bridge/commands";
import { revealLabel } from "../../machineWords";
import { toast } from "../../notifications/toast";
import { isMac } from "../../platform";
import { ContextMenuItem } from "../ui/ContextMenuItem";
import { ContextMenuSeparator } from "../ui/ContextMenuSeparator";
import { ContextMenuShell } from "../ui/ContextMenuShell";
import type { RecapTheme } from "./recapCardTheme";
import { NetworkLogo } from "./NetworkLogo";
import { copyRecapImage, openRecapPost, saveRecapImage, shareRecapImage } from "./recapShare";
import type { RecapView } from "./weeklyRecapModel";

const PASTE = isMac ? "⌘V" : "Ctrl+V";

const failed = (what: string) => (error: unknown) =>
  toast.error(i18n.t("connected:couldnTActionError", { action: what, error: String(error) }));

interface RecapShareMenuProps {
  anchor: HTMLElement;
  view: RecapView;
  theme: RecapTheme;
  onClose: () => void;
  run: (work: () => Promise<unknown>) => void;
}

/** Everywhere the card goes besides the clipboard, under the Share button. */
export function RecapShareMenu({ anchor, view, theme, onClose, run }: RecapShareMenuProps) {
  const tr = useCoreText();
  const pick = (work: () => Promise<unknown>) => () => {
    onClose();
    run(work);
  };

  return (
    <ContextMenuShell anchor={anchor} minWidth={240} onClose={onClose}>
      <ContextMenuItem
        icon={<NetworkLogo network="x" size={12} />}
        label={tr("connected:copyAndPostOnX")}
        description={tr("connected:opensXPasteTheCardWithShortcut", { shortcut: PASTE })}
        onClick={pick(() =>
          copyRecapImage(view, theme)
            .then(() => {
              openRecapPost(view, "x");
              toast.success(tr("connected:cardCopied"), { description: tr("connected:pasteItIntoThePostWithShortcut", { shortcut: PASTE }) });
            })
            .catch(failed(tr("connected:makeThePost"))),
        )}
      />
      <ContextMenuItem
        icon={<NetworkLogo network="linkedin" size={12} />}
        label={tr("connected:saveAndPostOnLinkedin")}
        description={tr("connected:opensLinkedinAddTheCardWithIts")}
        onClick={pick(() =>
          saveRecapImage(view, theme)
            .then((path) => {
              openRecapPost(view, "linkedin");
              toast.success(tr("connected:cardSavedToDownloads"), {
                description: tr("connected:inThePostAddItWithThe"),
                action: { label: revealLabel(), onClick: () => void RevealInFinder(path) },
              });
            })
            .catch(failed(tr("connected:makeThePost"))),
        )}
      />
      {isMac && (
        <ContextMenuItem
          icon={<Share size={12} />}
          label={tr("connected:shareWithFriends")}
          description={tr("connected:messagesMailAirdrop")}
          onClick={pick(() => shareRecapImage(view, theme, anchor.getBoundingClientRect()).catch(failed(tr("connected:openSharing"))))}
        />
      )}
      <ContextMenuSeparator />
      <ContextMenuItem
        icon={<Download size={12} />}
        label={tr("connected:saveToDownloads")}
        onClick={pick(() =>
          saveRecapImage(view, theme)
            .then((path) =>
              toast.success(tr("connected:savedTheCardToDownloads"), {
                action: { label: revealLabel(), onClick: () => void RevealInFinder(path) },
              }),
            )
            .catch(failed(tr("connected:saveTheImage"))),
        )}
      />
    </ContextMenuShell>
  );
}
