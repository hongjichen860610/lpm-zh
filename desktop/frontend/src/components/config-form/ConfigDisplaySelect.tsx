import { useCoreText } from "../../i18n";
import { isFooterDisplay, isHeaderDisplay } from "../../types";
import { ConfigSelect } from "./ConfigSelect";

export function ConfigDisplaySelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const tr = useCoreText();
  const inZone = !isHeaderDisplay(value) && !isFooterDisplay(value) && value !== "menu";
  return (
    <ConfigSelect
      value={value === "button" ? "" : value}
      onChange={onChange}
      options={[
        { value: "", label: tr("services:top") },
        { value: "footer", label: tr("services:bottom") },
        ...(value === "menu" ? [{ value: "menu", label: tr("services:legacy") }] : []),
        ...(inZone ? [{ value, label: tr("services:zoneName", { value }) }] : []),
      ]}
    />
  );
}
