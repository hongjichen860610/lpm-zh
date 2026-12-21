import { preferenceOf, setLanguage, useLanguagePreference, useSettingsText } from "../../i18n";
import { SettingsRow } from "../SettingsRow";
import { SettingsSelect } from "../SettingsSelect";

export function LanguageRow() {
  const t = useSettingsText();
  const value = useLanguagePreference();
  return (
    <SettingsRow id="general.language" label={t("language")} description={t("languageHint")}>
      <SettingsSelect
        aria-label={t("language")}
        value={value}
        onChange={(event) => setLanguage(preferenceOf(event.target.value))}
      >
        <option value="system">{t("system")}</option>
        <option value="zh-CN">简体中文</option>
        <option value="en">English</option>
      </SettingsSelect>
    </SettingsRow>
  );
}
