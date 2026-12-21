import { i18n } from "../../i18n";
import type { SearchField } from "./fileSearch";
import { FIELD_ERROR, TEXT_INPUT, fieldInputClass } from "./searchFieldStyles";

type FilterField = "include" | "exclude";

interface FilesSearchFiltersProps {
  values: Record<FilterField, string>;
  onChange: (field: FilterField, text: string) => void;
  // The field the search couldn't use, and why.
  invalid: { field: SearchField; message: string } | null;
}

const FIELDS = [
  { field: "include", get label() { return i18n.t("workspace:filesToInclude"); }, get placeholder() { return i18n.t("workspace:includeSrcTs"); } },
  { field: "exclude", get label() { return i18n.t("workspace:filesToExclude"); }, get placeholder() { return i18n.t("workspace:excludeTestTs"); } },
] as const;

// Comma lists of globs under the query. A plain name or path takes the
// folder: `src` searches everything under any folder called src.
export function FilesSearchFilters({ values, onChange, invalid }: FilesSearchFiltersProps) {
  return (
    <div className="flex shrink-0 flex-col gap-1 pl-8 pr-8 pt-1">
      {FIELDS.map(({ field, label, placeholder }) => {
        const error = invalid?.field === field ? invalid.message : null;
        return (
          <div key={field}>
            <input
              {...TEXT_INPUT}
              value={values[field]}
              onChange={(e) => onChange(field, e.target.value)}
              placeholder={placeholder}
              aria-label={label}
              aria-invalid={error !== null}
              className={`${fieldInputClass(error !== null)} px-2 font-mono text-[11.5px]`}
            />
            {error && (
              <p role="alert" className={FIELD_ERROR}>
                {error}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
