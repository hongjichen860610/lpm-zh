import { useCoreText } from "../i18n";
import { catalogLesson } from "../lessonCatalog";
import type { AppTip } from "./appTips";
import { renderSegments } from "./KeyCombo";
import { FooterCard } from "./lessons/FooterCard";
import { TipLessonRow } from "./lessons/TipLessonRow";

export function AppTipText({ tip }: { tip: AppTip }) {
  useCoreText();
  const lesson = tip.lesson ? catalogLesson(tip.lesson) : undefined;
  return (
    <FooterCard lesson={lesson && <TipLessonRow lesson={lesson} />}>
      <span className="flex flex-wrap items-center gap-1 text-[12px] text-[var(--composer-fg-muted)]">
        {renderSegments(tip.segments)}
      </span>
    </FooterCard>
  );
}
