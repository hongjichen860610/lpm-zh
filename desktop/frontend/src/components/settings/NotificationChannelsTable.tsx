import { useCoreText } from "../../i18n";
import {
  NOTIFICATION_CHANNELS,
  NOTIFICATION_EVENTS,
  channelEnabled,
  offersChannel,
  type NotificationChannel,
} from "../../notifications/channels";
import type { NotificationEvent } from "../../notifications/types";
import type { Settings } from "../../store/settings";
import { CheckboxInput } from "./CheckboxInput";
import { CAPS_LABEL } from "./sectionStyles";

interface NotificationChannelsTableProps {
  settings: Settings;
  update: (patch: Partial<Settings>) => unknown;
}

/** One row per kind of news, one column per way it can reach you. A cell is
 *  written only when it's changed; the rest keep following their defaults. */
export function NotificationChannelsTable({ settings, update }: NotificationChannelsTableProps) {
  const tr = useCoreText();
  const set = (event: NotificationEvent, channel: NotificationChannel, on: boolean) => {
    const prefs = settings.notificationChannels ?? {};
    void update({ notificationChannels: { ...prefs, [event]: { ...prefs[event], [channel]: on } } });
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[22rem] text-[13px]">
        <thead>
          <tr className={`border-b border-[var(--border)] bg-[var(--bg-primary)]/50 ${CAPS_LABEL}`}>
            <th scope="col" className="py-2 pl-4 pr-3 text-left font-medium">
              {tr("advanced:event")}
            </th>
            {NOTIFICATION_CHANNELS.map((c) => (
              <th key={c.id} scope="col" className="w-20 px-2 py-2 text-center font-medium last:pr-4">
                {tr("advanced:channel_" + c.id)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {NOTIFICATION_EVENTS.map((e) => (
            <tr key={e.id} className="border-b border-[var(--border)] last:border-0">
              <th scope="row" className="h-12 py-1.5 pl-4 pr-3 text-left font-normal text-[var(--text-primary)]">
                {tr("advanced:channel_" + e.id)}
                {e.hint && <span className="block text-[11px] leading-snug text-[var(--text-muted)]">{tr("advanced:channel_" + e.id + "Hint")}</span>}
              </th>
              {NOTIFICATION_CHANNELS.map((c) => (
                <td
                  key={c.id}
                  title={offersChannel(e.id, c.id) ? undefined : tr("advanced:notOfferedForThisEvent")}
                  className="px-2 py-1.5 text-center align-middle last:pr-4"
                >
                  {offersChannel(e.id, c.id) ? (
                    <span className="inline-flex align-middle">
                      <CheckboxInput
                        aria-label={`${tr("advanced:channel_" + e.id)}: ${tr("advanced:channel_" + c.id)}`}
                        checked={channelEnabled(settings, e.id, c.id)}
                        onChange={(on) => set(e.id, c.id, on)}
                      />
                    </span>
                  ) : (
                    <span aria-label={tr("advanced:notOffered")} className="text-[var(--text-muted)] opacity-50">
                      —
                    </span>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
