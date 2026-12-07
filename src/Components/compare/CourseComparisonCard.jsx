import { Link } from "react-router-dom";
import useLocale, { useApiText } from "../hooks/useLocale";
import ComparisonIcon from "./ComparisonIcon";

const fields = [
  { key: "startDate", label: "شروع دوره", icon: "calendar", format: "date" },
  { key: "endDate", label: "پایان دوره", icon: "calendar", format: "date" },
  { key: "level", label: "سطح دوره", icon: "level", format: "text" },
  { key: "status", label: "وضعیت دوره", icon: "status", format: "text" },
  { key: "students", label: "تعداد دانشجویان", icon: "students", format: "number" },
  { key: "capacity", label: "ظرفیت دوره", icon: "students", format: "number" },
];

const CourseComparisonCard = ({
  slot,
  courses,
  course,
  otherCourse,
  highlightDifferences,
  onSelect,
}) => {
  const { t, formatDate, formatNumber } = useLocale();
  const apiText = useApiText();
  const selectId = `comparison-course-${slot}`;
  const slotLabel = slot === "first" ? "انتخاب دورهٔ اول" : "انتخاب دورهٔ دوم";
  const missing = t("ثبت نشده");
  const title = apiText(course?.title) ?? t("دوره آموزشی");
  const teacher = course?.teacher;
  const formatDay = (value) => formatDate(new Date(value));
  const formatters = { date: formatDay, text: apiText, number: formatNumber };
  const formatValue = (value, kind) => value === null ? missing : formatters[kind](value);
  const differs = (key, kind) => {
    if (!highlightDifferences || !course || !otherCourse) return false;

    const value = course[key];
    const otherValue = otherCourse[key];
    return kind === "date" && value !== null && otherValue !== null
      ? formatDay(value) !== formatDay(otherValue)
      : value !== otherValue;
  };
  const differenceLabel = (isDifferent) => isDifferent && (
    <span className="sr-only"> {t("متفاوت با دورهٔ دیگر")}</span>
  );
  const teacherDiffers = differs("teacher");
  const priceDiffers = differs("price");
  const ratingDiffers = differs("rating");

  return (
    <article className="comparison-course-card" aria-labelledby={`${selectId}-label`}>
      <div className="comparison-card-selection">
        <label id={`${selectId}-label`} htmlFor={selectId}>{t(slotLabel)}</label>
        <select
          id={selectId}
          value={course?.id ?? ""}
          onChange={(event) => onSelect(event.target.value)}
          disabled={courses.length < 2}
        >
          {!course && <option value="">{t("انتخاب دوره")}</option>}
          {courses.map(({ id, title: optionTitle, titleIndex }) => {
            const label = apiText(optionTitle) ?? t("دوره آموزشی");

            return (
              <option key={id} value={id} disabled={id === otherCourse?.id} dir="auto">
                {titleIndex ? `${label} (${formatNumber(titleIndex)})` : label}
              </option>
            );
          })}
        </select>
      </div>

      {course ? (
        <>
          <div className="comparison-card-header">
            <div className="comparison-card-summary">
              <span className="comparison-course-symbol"><ComparisonIcon name="book" /></span>
              <p className={`comparison-course-rating${ratingDiffers ? " comparison-difference" : ""}`}>
                <span aria-hidden="true">★</span>
                {course.rating === null
                  ? t("بدون امتیاز")
                  : t("امتیاز {rating} از {max}", {
                    rating: formatNumber(course.rating),
                    max: formatNumber(5),
                  })}
                {differenceLabel(ratingDiffers)}
              </p>
            </div>

            <h3><bdi>{title}</bdi></h3>

            <div className={`comparison-teacher${teacherDiffers ? " comparison-difference" : ""}`}>
              <span className="comparison-teacher-avatar" aria-hidden="true">
                {teacher ? <bdi>{Array.from(teacher)[0]}</bdi> : <ComparisonIcon name="students" />}
              </span>
              <div>
                <p>{t("مدرس دوره")}</p>
                <strong><bdi>{teacher ?? missing}</bdi></strong>
                {differenceLabel(teacherDiffers)}
              </div>
            </div>
          </div>

          <dl className="comparison-details">
            {fields.map(({ key, label, icon, format }) => {
              const isDifferent = differs(key, format);

              return (
                <div key={key} className={`comparison-detail-row${isDifferent ? " comparison-difference" : ""}`}>
                  <dt><ComparisonIcon name={icon} /><span>{t(label)}</span></dt>
                  <dd><bdi>{formatValue(course[key], format)}</bdi>{differenceLabel(isDifferent)}</dd>
                </div>
              );
            })}
          </dl>

          <div className="comparison-card-footer">
            <div className={`comparison-price${priceDiffers ? " comparison-difference" : ""}`}>
              <span>{t("هزینه دوره")}</span>
              <p>
                <strong>{course.price === 0 ? t("رایگان") : formatValue(course.price, "number")}</strong>
                {course.price > 0 && <span>{t("تومان")}</span>}
                {differenceLabel(priceDiffers)}
              </p>
            </div>
            <Link
              className="comparison-select-button"
              to={`/courses/${encodeURIComponent(course.id)}`}
              aria-label={t("مشاهدهٔ دورهٔ {title}", { title })}
            >
              <span>{t("مشاهده دوره")}</span>
              <span className="comparison-button-arrow"><ComparisonIcon name="arrow" /></span>
            </Link>
          </div>
        </>
      ) : (
        <p className="comparison-card-placeholder">{t("برای مقایسه به دو دورهٔ متفاوت نیاز است.")}</p>
      )}
    </article>
  );
};

export default CourseComparisonCard;
