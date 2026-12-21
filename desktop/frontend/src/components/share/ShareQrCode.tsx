import { useCoreText } from "../../i18n";
import { useEffect, useState } from "react";
import { PeerShareQr } from "../../../bridge/commands";

// The share link for a phone's camera. The SVG is drawn on this machine from
// the link alone.
export function ShareQrCode({ link }: { link: string }) {
  const tr = useCoreText();
  const [svg, setSvg] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    void PeerShareQr(link)
      .then((drawn) => {
        if (live) setSvg(drawn);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [link]);

  return (
    <div className="flex flex-col gap-3 rounded-[10px] bg-[var(--bg-secondary)] p-3">
      <div
        aria-label={tr("connected:qrCodeForTheShareLink")}
        role="img"
        className="aspect-square w-full overflow-hidden rounded-md bg-white [&>svg]:h-full [&>svg]:w-full"
        dangerouslySetInnerHTML={svg ? { __html: svg } : undefined}
      />
      <p className="text-center text-xs leading-relaxed text-[var(--text-secondary)]">
        {tr("connected:pointAPhoneSCameraHereThe")}
      </p>
    </div>
  );
}
