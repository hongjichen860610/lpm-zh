import { useCoreText } from "../../i18n";
import { TalkMenu } from "./TalkMenu";
import { TalkMenuOption } from "./TalkMenuOption";
import { TALK_VALUE_MENU } from "./talkStyles";

interface TalkServicesMenuProps {
  // Every service the project has, and the ones the step is for (none = all).
  services: string[];
  picked: string[];
  onChange: (picked: string[]) => void;
}

// The services a step starts, stops or restarts, several at once; it stays
// open while they're ticked.
export function TalkServicesMenu({ services, picked, onChange }: TalkServicesMenuProps) {
  const tr = useCoreText();
  const all = picked.length === 0;
  const toggle = (name: string) => {
    const next = picked.includes(name) ? picked.filter((s) => s !== name) : [...picked, name];
    onChange(next.length === services.length ? [] : services.filter((s) => next.includes(s)));
  };

  return (
    <TalkMenu
      ariaLabel={tr("connected:changeTheServices")}
      listLabel={tr("connected:services")}
      multiple
      width={220}
      className={TALK_VALUE_MENU}
      trigger={<span className="truncate">{all ? tr("connected:everyService") : picked.join(", ")}</span>}
    >
      {() => (
        <>
          <TalkMenuOption label={tr("connected:everyServiceAlt")} on={all} autoFocus onClick={() => onChange([])} />
          {services.map((name) => (
            <TalkMenuOption key={name} label={name} on={!all && picked.includes(name)} onClick={() => toggle(name)} />
          ))}
        </>
      )}
    </TalkMenu>
  );
}
