
import { useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";

import ComparisonHero from "../Components/compare/ComparisonHero";
import ComparisonIcon from "../Components/compare/ComparisonIcon";
import CourseComparisonCard from "../Components/compare/CourseComparisonCard";
import useComparisonMotion from "../Components/compare/useComparisonMotion";

import useLocale, { useApiQuery } from "../Components/hooks/useLocale";
import getCoursesForComparison from "../core/services/courses/getCoursesForComparison";
import { resolveComparisonSelection } from "../core/utils/courseComparison";

const ComparePage = () => {
  const { t } = useLocale();
  const pageRef = useRef(null);

  const [searchParams, setSearchParams] = useSearchParams();
  const [highlightDifferences, setHighlightDifferences] = useState(false);

  const {
    data: courses = [],
    isPending,
    isError,
    isFetching,
    refetch,
  } = useApiQuery({
    queryKey: ["coursesForComparison"],
    queryFn: getCoursesForComparison,
  });

  const [first, second] = resolveComparisonSelection(courses, searchParams);
  const canCompare = Boolean(first && second);

  useComparisonMotion(
    pageRef,
    first?.id,
    second?.id,
    highlightDifferences
  );

  const selectCourses = (firstId, secondId) => {
    if (!firstId || !secondId || firstId === secondId) return;

    const next = new URLSearchParams(searchParams);
    next.set("first", firstId);
    next.set("second", secondId);

    setSearchParams(next, {
      replace: true,
      preventScrollReset: true,
    });
  };

  return (
    <div
      ref={pageRef}
      className="
        comparison-page min-h-screen w-full
      
        text-[var(--color-text-dark)]
         dark:text-white
        text-start
        [&_*:focus-visible]:outline-2
        [&_*:focus-visible]:outline-[var(--color-primary)]
        [&_*:focus-visible]:outline-offset-[3px]
        [&_button:disabled]:cursor-not-allowed
        [&_button:disabled]:opacity-55
        [&_select:disabled]:cursor-not-allowed
        [&_select:disabled]:opacity-55
      "
    >
      <div
        className="
          comparison-container mx-auto w-full max-w-[1180px]
          px-[clamp(14px,2.8vw,32px)]
          pt-[clamp(14px,2.8vw,32px)]
          pb-[clamp(32px,5vw,56px)]
        "
      >
        <ComparisonHero />

        <section
          className="comparison-courses-section mt-10"
          aria-labelledby="comparison-courses-title"
        >
          <div
            className="
              comparison-section-heading mb-6
              flex flex-wrap items-center justify-between gap-4
            "
          >
            <h2
              id="comparison-courses-title"
              className="text-xl font-bold sm:text-2xl"
            >
              {t("دوره‌های مورد نظرت را انتخاب کن")}
            </h2>

            <div className="comparison-controls flex items-center gap-3">
              <label
                className="
                  comparison-difference-toggle
                  inline-flex cursor-pointer items-center gap-2
                  text-sm text-[var(--color-text-muted)]
                "
              >
                <input
                  type="checkbox"
                  checked={highlightDifferences}
                  disabled={!canCompare}
                  onChange={(event) =>
                    setHighlightDifferences(event.target.checked)
                  }
                  className="
                    size-4 cursor-pointer accent-[var(--color-primary)]
                    disabled:cursor-not-allowed
                  "
                />

                <span>{t("نمایش تفاوت‌ها")}</span>
              </label>

              <button
                type="button"
                className="
                  comparison-swap-button flex size-10 items-center
                  justify-center rounded-xl border
                  border-[var(--color-border)]
                  bg-[var(--color-bg-field)]
                  transition-colors
                  hover:border-[var(--color-primary)]
                  hover:text-[var(--color-primary)]
                  disabled:opacity-50
                "
                aria-label={t("جابه‌جایی دو دوره")}
                title={t("جابه‌جایی دو دوره")}
                disabled={!canCompare}
                onClick={() => selectCourses(second.id, first.id)}
              >
                <ComparisonIcon name="swap" />
              </button>
            </div>
          </div>

          {courses.length > 0 ? (
            <div className="comparison-cards-container relative">
              {canCompare && (
                <span
                  className="
                    comparison-versus absolute left-1/2 top-1/2 z-10
                    flex size-10 -translate-x-1/2 -translate-y-1/2
                    items-center justify-center rounded-full
                    border border-[var(--color-border)]
                    bg-[var(--color-bg-main)] text-[var(--color-primary)]
                    dark:bg-[#353535]
                    max-[700px]:hidden
                  "
                  aria-hidden="true"
                >
                  <ComparisonIcon name="swap" />
                </span>
              )}

              <div
                className="
                  comparison-cards-grid grid grid-cols-1 gap-5
                  min-[701px]:grid-cols-2
                "
              >
                <CourseComparisonCard
                  slot="first"
                  courses={courses}
                  course={first}
                  otherCourse={second}
                  highlightDifferences={highlightDifferences}
                  onSelect={(id) => selectCourses(id, second?.id)}
                />

                <CourseComparisonCard
                  slot="second"
                  courses={courses}
                  course={second}
                  otherCourse={first}
                  highlightDifferences={highlightDifferences}
                  onSelect={(id) => selectCourses(first?.id, id)}
                />
              </div>
            </div>
          ) : (
            <div
              className="
                comparison-feedback flex min-h-[240px] flex-col
                items-center justify-center gap-4 rounded-2xl
                border border-dashed border-[var(--color-border)]
                bg-[var(--color-bg-field)] p-6 text-center
                dark:bg-[#353535]
              "
            >
              <span
                className="
                  comparison-feedback-symbol flex size-14 items-center
                  justify-center rounded-full
                  bg-[var(--color-primary)]/10
                  text-[var(--color-primary)]
                "
              >
                <ComparisonIcon name="book" />
              </span>

              {isError ? (
                <>
                  <p className="text-sm font-medium" role="alert">
                    {t("دریافت دوره‌ها با مشکل مواجه شد")}
                  </p>

                  <button
                    type="button"
                    className="
                      comparison-secondary-button rounded-xl
                      border border-[var(--color-border)] px-5 py-2.5
                      text-sm font-medium transition-colors
                      hover:border-[var(--color-primary)]
                      hover:text-[var(--color-primary)]
                      disabled:opacity-50
                    "
                    onClick={() => refetch()}
                    disabled={isFetching}
                  >
                    {t(isFetching ? "در حال تلاش..." : "تلاش دوباره")}
                  </button>
                </>
              ) : (
                <p className="text-sm text-[var(--color-text-muted)]" role="status">
                  {t(
                    isPending
                      ? "در حال بارگذاری"
                      : "هنوز دوره‌ای برای مقایسه وجود ندارد"
                  )}
                </p>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default ComparePage;
