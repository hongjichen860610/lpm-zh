import { useCoreText } from "../i18n";
import { Images } from "lucide-react";
import type { SidebarNavEntry } from "../components/SidebarNavRow";
import { CountBadge } from "../components/ui/CountBadge";
import { useAppStore } from "../store/app";
import { openGalleryView, useNewGalleryCount } from "../store/gallery";

// The footer's Gallery row: what agents made since it was last open rides on it.
export function useGalleryNavEntry(): SidebarNavEntry {
  const tr = useCoreText();
  const active = useAppStore((s) => s.view === "gallery");
  const fresh = useNewGalleryCount();
  const badge = fresh > 0 ? <CountBadge count={fresh} label={tr("navigation:galleryNew")} /> : undefined;
  return {
    id: "gallery",
    label: tr("navigation:GalleryNavEntry"),
    icon: <Images size={14} strokeWidth={2} />,
    active,
    onSelect: () => openGalleryView(),
    description: tr("navigation:galleryIntro"),
    trailing: badge,
    menuSignal: fresh > 0 ? "new" : undefined,
    menuHints: badge ? [`${fresh} new in the Gallery`] : [],
  };
}
