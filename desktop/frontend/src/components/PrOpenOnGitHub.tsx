import { useCoreText } from "../i18n";
import { ExternalLink } from "lucide-react";
import { BrowserOpenURL } from "../../bridge/runtime";
import { TEXT_ACTION } from "./ui/buttons";

export function PrOpenOnGitHub({ url, onClose, site = "GitHub" }: { url: string; onClose: () => void; site?: string }) {
  const tr = useCoreText();
  return (
    <button
      type="button"
      onClick={() => {
        onClose();
        BrowserOpenURL(url);
      }}
      className={`${TEXT_ACTION} shrink-0 whitespace-nowrap`}
    >
      <ExternalLink size={11} />
      {tr("git:openOn")} {site}
    </button>
  );
}
