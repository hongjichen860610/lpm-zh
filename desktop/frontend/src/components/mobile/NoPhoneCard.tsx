import { useCoreText } from "../../i18n";
import { useState } from "react";
import { SetupStep } from "./SetupStep";
import { AppleIcon } from "./AppleIcon";
import { GooglePlayIcon } from "./GooglePlayIcon";
import { PRIMARY_BUTTON, QUIET_BUTTON, SECONDARY_BUTTON } from "./styles";
import { BrowserOpenURL } from "../../../bridge/runtime";
import { APP_STORE_URL, PLAY_STORE_URL } from "../../mobile/links";
import { useMachineWords } from "../settings/useMachineWords";

/** First run, as three steps: get the app, set up Tailscale so the pairing code
 *  works from anywhere, then pair. Skipping Tailscale stays one click, and the
 *  card says what that means. */
export function NoPhoneCard({
  awayReady,
  busy,
  settingUpAway,
  onPair,
  onSetUpAway,
}: {
  awayReady: boolean;
  busy: boolean;
  settingUpAway: boolean;
  onPair: () => void;
  onSetUpAway: () => void;
}) {
  const tr = useCoreText();
  const words = useMachineWords();
  const [skipped, setSkipped] = useState(false);
  const ready = awayReady || skipped;

  return (
    <div className="divide-y divide-[var(--border)] overflow-hidden rounded-xl border border-[var(--border)]">
      <SetupStep n={1} done={false} title={tr("connected:getLpmLink")} detail={tr("connected:onIphoneAndIpadFromTheApp")}>
        <button onClick={() => BrowserOpenURL(APP_STORE_URL)} className={SECONDARY_BUTTON}>
          <span className="flex items-center gap-1.5">
            <AppleIcon size={12} /> App Store
          </span>
        </button>
        <button onClick={() => BrowserOpenURL(PLAY_STORE_URL)} className={SECONDARY_BUTTON}>
          <span className="flex items-center gap-1.5">
            <GooglePlayIcon size={11} /> Google Play
          </span>
        </button>
      </SetupStep>
      <SetupStep
        n={2}
        done={awayReady}
        title={tr("connected:setUpTailscale")}
        detail={
          awayReady
            ? tr("connected:doneThePairingCodeWillWorkFrom")
            : skipped
              ? tr("connected:skippedYourDeviceWillConnectOnlyOn", { machine: words.thisMachine })
              : tr("connected:soYourDeviceReachesMachineFromAnywhere", { machine: words.thisMachine })
        }
      >
        {!awayReady && (
          <>
            {!skipped && (
              <button onClick={() => setSkipped(true)} className={QUIET_BUTTON}>
                {tr("connected:skip")}
              </button>
            )}
            <button
              onClick={onSetUpAway}
              disabled={settingUpAway}
              className={skipped ? SECONDARY_BUTTON : PRIMARY_BUTTON}
            >
              {settingUpAway ? tr("connected:opening") : tr("connected:setUp")}
            </button>
          </>
        )}
      </SetupStep>
      <SetupStep
        n={3}
        done={false}
        title={tr("connected:pairADevice")}
        detail={tr("connected:turnsOnRemoteControlAndShowsA")}
      >
        <button onClick={onPair} disabled={busy} className={ready ? PRIMARY_BUTTON : SECONDARY_BUTTON}>
          {busy ? tr("connected:preparing") : tr("connected:pairADevice")}
        </button>
      </SetupStep>
    </div>
  );
}
