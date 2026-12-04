import { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import ComparisonHero from "../Components/compare/ComparisonHero";
import ComparisonIcon from "../Components/compare/ComparisonIcon";
import CourseComparisonCard from "../Components/compare/CourseComparisonCard";
import useComparisonMotion from "../Components/compare/useComparisonMotion";
import useLocale from "../Components/hooks/useLocale";
import getCoursesForComparison from "../core/services/courses/getCoursesForComparison";
import { resolveComparisonSelection } from "../core/utils/courseComparison";
import "../assets/styles/compare.css";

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
  } = useQuery({
    queryKey: ["coursesForComparison"],
    queryFn: getCoursesForComparison,
  });

  const [first, second] = resolveComparisonSelection(courses, searchParams);
  const canCompare = Boolean(first && second);
  useComparisonMotion(pageRef, first?.id, second?.id, highlightDifferences);

  const selectCourses = (firstId, secondId) => {
    if (!firstId || !secondId || firstId === secondId) return;

    const next = new URLSearchParams(searchParams);
    next.set("first", firstId);
    next.set("second", secondId);
    setSearchParams(next, { replace: true, preventScrollReset: true });
  };

  return (
    <div ref={pageRef} className="comparison-page">
      <div className="comparison-container">
        <ComparisonHero />

        <section className="comparison-courses-section" aria-labelledby="comparison-courses-title">
          <div className="comparison-section-heading">
            <h2 id="comparison-courses-title">{t("دوره‌های مورد نظرت را انتخاب کن")}</h2>
            <div className="comparison-controls">
              <label className="comparison-difference-toggle">
                <input
                  type="checkbox"
                  checked={highlightDifferences}
                  disabled={!canCompare}
                  onChange={(event) => setHighlightDifferences(event.target.checked)}
                />
                <span className="comparison-switch" aria-hidden="true" />
                {t("نمایش تفاوت‌ها")}
              </label>
              <button
                type="button"
                className="comparison-swap-button"
                aria-label={t("جابه‌جایی دو دوره")}
                title={t("جابه‌جایی دو دوره")}
                disabled={!canCompare}
                onClick={() => selectCourses(second.id, first.id)}
              >
                <ComparisonIcon name="swap" />
              </button>
            </div>
          </div>

          {courses.length ? (
            <div className="comparison-cards-container">
              {canCompare && <span className="comparison-versus" aria-hidden="true"><ComparisonIcon name="swap" /></span>}
              <div className="comparison-cards-grid">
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
            <div className="comparison-feedback">
              <span className="comparison-feedback-symbol"><ComparisonIcon name="book" /></span>
              {isError ? (
                <>
                  <p role="alert">{t("دریافت دوره‌ها با مشکل مواجه شد")}</p>
                  <button type="button" className="comparison-secondary-button" onClick={() => refetch()} disabled={isFetching}>
                    {t(isFetching ? "در حال تلاش..." : "تلاش دوباره")}
                  </button>
                </>
              ) : (
                <p role="status">{t(isPending ? "در حال بارگذاری" : "هنوز دوره‌ای برای مقایسه وجود ندارد")}</p>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default ComparePage;
