import { i18n, useCoreText } from "../i18n";
import { type LayoutDetail } from "../layoutDetail";
import { ROW_DETAIL_LOOK } from "./rowDetailLook";

interface RowDetailFaceProps {
  detail: LayoutDetail;
  // What the previewed project shows for it: empty for nothing, left out for a
  // detail with no text of its own.
  value?: string;
}

/** A detail's icon, name and value, as a builder's chips show it. */
export function RowDetailFace({ detail, value }: RowDetailFaceProps) {
  const tr = useCoreText();
  const { Icon, color } = ROW_DETAIL_LOOK[detail];
  let preview = value;
  if (i18n.language === "zh-CN" && value) {
    if (detail === "files" || detail === "todos") {
      preview = tr("navigation:amount_" + detail, { amount: value.split(" ")[0] });
    } else if (detail === "commit") {
      const time = /^(\d+)(mo|[mhdwy])$/.exec(value);
      if (time) preview = tr("navigation:ago_" + time[2], { amount: time[1] });
      if (value === "now") preview = tr("navigation:now");
    }
  }
  return (
    <>
      <Icon size={12} style={{ color }} className="shrink-0" aria-hidden="true" />
      <span className="whitespace-nowrap font-medium">{tr("navigation:field_" + detail)}</span>
      {value !== undefined && (
        <span
          className={`max-w-[120px] truncate border-l border-[var(--border)] pl-1.5 text-[11px] tabular-nums text-[var(--text-muted)] ${
            value ? "" : "italic"
          }`}
        >
          {preview || tr("navigation:noData")}
        </span>
      )}
    </>
  );
}
