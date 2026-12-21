import { useCoreText } from "../i18n";
import { useState, type CSSProperties, type MouseEvent } from "react";
import { isQuitChord, QUIT_LABEL, SETTINGS_CHORD } from "../appMenuKeys";
import { checkForUpdates } from "../checkForUpdates";
import { starOnGithub } from "../githubStarred";
import { useEventListener } from "../hooks/useEventListener";
import { chordLabel, matchesChord } from "../keys";
import { busyPlacesNow, requestQuit, useQuitGuard } from "../quitGuard";
import { AboutDialog } from "./AboutDialog";
import { MenuIcon } from "./icons";
import { ConfirmDialog } from "./ui/ConfirmDialog";
import { ContextMenuItem } from "./ui/ContextMenuItem";
import { ContextMenuSeparator } from "./ui/ContextMenuSeparator";
import { ContextMenuShell } from "./ui/ContextMenuShell";
import { ContextMenuSubmenu } from "./ui/ContextMenuSubmenu";
import { stepInterfaceSize } from "../interfaceSizeMenu";
import { Tooltip } from "./ui/Tooltip";

interface AppMenuButtonProps {
  onSettings: () => void;
  onFeedback: () => void;
}

/** Linux/Windows stand-in for the macOS app menu: Settings, About, updates,
 *  the interface size and Quit, plus their Ctrl+, and Ctrl+Shift+Q keys. Quit
 *  by key asks first, since it stops every terminal and agent; a second
 *  deliberate press confirms. With agents mid-task, the question lists them
 *  (QuitGuardHost). */
export function AppMenuButton({ onSettings, onFeedback }: AppMenuButtonProps) {
  const tr = useCoreText();
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [confirmQuit, setConfirmQuit] = useState(false);

  // Capture phase: a focused terminal or composer would otherwise consume both.
  useEventListener(
    "keydown",
    (e) => {
      if (isQuitChord(e)) {
        e.preventDefault();
        e.stopPropagation();
        if (e.repeat) return;
        if (confirmQuit) {
          setConfirmQuit(false);
          requestQuit();
        } else if (useQuitGuard.getState().asking || busyPlacesNow().length > 0) requestQuit();
        else setConfirmQuit(true);
      } else if (matchesChord(e, SETTINGS_CHORD)) {
        e.preventDefault();
        e.stopPropagation();
        onSettings();
      }
    },
    window,
    true,
    true,
  );

  const openMenu = (e: MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setMenu((m) => (m ? null : { x: r.left, y: r.bottom + 4 }));
  };

  const pick = (action: () => void) => () => {
    setMenu(null);
    action();
  };

  return (
    <div className="mr-auto pl-[15px]">
      {/* Not a native title: the webview would draw it over the open menu. */}
      <Tooltip content={tr("advanced:appMenu")} side="right" delay={500} disabled={menu !== null} triggerClassName="flex">
        <button
          onClick={openMenu}
          // While open, keep this press from reaching the menu's outside-click
          // handler, so the click below closes the menu instead of reopening it.
          onMouseDown={(e) => {
            if (menu) e.stopPropagation();
          }}
          style={{ "--app-draggable": "no-drag" } as CSSProperties}
          className="flex h-5 w-5 items-center justify-center rounded text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] [&_svg]:h-3.5 [&_svg]:w-3.5"
          aria-label={tr("advanced:appMenu")}
          aria-haspopup="menu"
          aria-expanded={menu !== null}
        >
          <MenuIcon />
        </button>
      </Tooltip>
      {menu && (
        <ContextMenuShell x={menu.x} y={menu.y} minWidth={200} onClose={() => setMenu(null)}>
          <ContextMenuItem label={tr("advanced:settings")} shortcut={chordLabel(SETTINGS_CHORD)} onClick={pick(onSettings)} />
          <ContextMenuItem label={tr("advanced:feedback")} onClick={pick(onFeedback)} />
          <ContextMenuItem label={tr("advanced:star")} onClick={pick(starOnGithub)} />
          <ContextMenuItem label={tr("advanced:updates")} onClick={pick(() => void checkForUpdates())} />
          <ContextMenuItem label={tr("advanced:aboutMenu")} onClick={pick(() => setAboutOpen(true))} />
          <ContextMenuSeparator />
          {/* The macOS View menu's sizes, with no keys: the zoom keys size terminal text. */}
          <ContextMenuSubmenu label={tr("advanced:size")}>
            <ContextMenuItem label={tr("advanced:bigger")} onClick={pick(() => void stepInterfaceSize(1))} />
            <ContextMenuItem label={tr("advanced:smaller")} onClick={pick(() => void stepInterfaceSize(-1))} />
            <ContextMenuItem label={tr("advanced:actualSize")} onClick={pick(() => void stepInterfaceSize(0))} />
          </ContextMenuSubmenu>
          <ContextMenuSeparator />
          <ContextMenuItem label={tr("advanced:quitApp")} shortcut={QUIT_LABEL} onClick={pick(requestQuit)} />
        </ContextMenuShell>
      )}
      <AboutDialog open={aboutOpen} onClose={() => setAboutOpen(false)} />
      <ConfirmDialog
        open={confirmQuit}
        title={tr("advanced:quitQuestion")}
        body={tr("advanced:quitBody", { keys: QUIT_LABEL })}
        confirmLabel={tr("advanced:quit")}
        onCancel={() => setConfirmQuit(false)}
        onConfirm={() => {
          setConfirmQuit(false);
          requestQuit();
        }}
      />
    </div>
  );
}
