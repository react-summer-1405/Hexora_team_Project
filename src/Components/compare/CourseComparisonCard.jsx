
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";

import useLocale from "../hooks/useLocale";
import ComparisonIcon from "./ComparisonIcon";

const fields = [
  { key: "startDate", label: "شروع دوره", icon: "calendar", format: "date" },
  { key: "endDate", label: "پایان دوره", icon: "calendar", format: "date" },
  { key: "level", label: "سطح دوره", icon: "level", format: "text" },
  { key: "status", label: "وضعیت دوره", icon: "status", format: "text" },
  { key: "students", label: "تعداد دانشجویان", icon: "students", format: "number" },
  { key: "capacity", label: "ظرفیت دوره", icon: "students", format: "number" },
];

const differenceClass =
  "comparison-difference relative isolate rounded-[6px] bg-[color-mix(in_srgb,var(--color-account-yellow)_18%,var(--color-bg-main))] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-account-yellow)_65%,var(--color-border))]";

const CourseComparisonCard = ({
  slot,
  courses,
  course,
  otherCourse,
  highlightDifferences,
  onSelect,
}) => {
  const { t, formatDate, formatNumber } = useLocale();

  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");

  const dropdownRef = useRef(null);
  const menuRef = useRef(null);
  const searchRef = useRef(null);
  const animationRef = useRef(null);

  const selectId = `comparison-course-${slot}`;
  const slotLabel = slot === "first" ? "انتخاب دورهٔ اول" : "انتخاب دورهٔ دوم";
  const missing = t("ثبت نشده");
  const title = course?.title ?? t("دوره آموزشی");

  const filteredCourses = courses.filter((item) =>
    item.title?.toLowerCase().includes(search.trim().toLowerCase())
  );

  useEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;

    gsap.set(menu, {
      height: 0,
      opacity: 0,
      y: -8,
      overflow: "hidden",
      pointerEvents: "none",
    });

    return () => {
      animationRef.current?.kill();
    };
  }, []);

  useEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;

    animationRef.current?.kill();

    if (isOpen) {
      gsap.set(menu, {
        pointerEvents: "auto",
        visibility: "visible",
      });

      animationRef.current = gsap.to(menu, {
        height: "auto",
        opacity: 1,
        y: 0,
        duration: 0.3,
        ease: "power2.out",
      });

      searchRef.current?.focus();
    } else {
      animationRef.current = gsap.to(menu, {
        height: 0,
        opacity: 0,
        y: -8,
        duration: 0.22,
        ease: "power2.in",
        onComplete: () => {
          gsap.set(menu, {
            pointerEvents: "none",
            visibility: "hidden",
          });
        },
      });

      setSearch("");
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (event) => {
      if (!dropdownRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("touchstart", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("touchstart", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  const formatDay = (value) => formatDate(new Date(value));

  const formatters = {
    date: formatDay,
    text: t,
    number: formatNumber,
  };

  const formatValue = (value, kind) =>
    value === null || value === undefined
      ? missing
      : formatters[kind](value);

  const differs = (key, kind) => {
    if (!highlightDifferences || !course || !otherCourse) return false;

    const value = course[key];
    const otherValue = otherCourse[key];

    return kind === "date" && value !== null && otherValue !== null
      ? formatDay(value) !== formatDay(otherValue)
      : value !== otherValue;
  };

  const differenceLabel = (isDifferent) =>
    isDifferent && (
      <span className="sr-only">
        {t("متفاوت با دورهٔ دیگر")}
      </span>
    );

  const teacherDiffers = differs("teacher");
  const priceDiffers = differs("price");
  const ratingDiffers = differs("rating");

  const handleSelect = (id) => {
    if (!id || id === otherCourse?.id) return;

    onSelect(id);
    setIsOpen(false);
    setSearch("");
  };

  return (
    <article
      className="comparison-course-card flex min-w-0 flex-col overflow-hidden rounded-[20px] border border-[var(--color-border)] border-t-[3px] border-t-[var(--color-primary)] bg-[var(--color-bg-main)] shadow-[0_12px_30px_-22px_#151c3559]"
      aria-labelledby={`${selectId}-label`}
    >
      <div
        ref={dropdownRef}
        className="comparison-card-selection relative grid gap-[9px] border-b border-[var(--color-border)] bg-[color-mix(in_srgb,var(--color-primary)_7%,var(--color-bg-main))] p-[clamp(16px,2.5vw,28px)]"
      >
        <label
          id={`${selectId}-label`}
          className="text-sm font-bold"
        >
          {t(slotLabel)}
        </label>

        <button
          type="button"
          disabled={courses.length < 2}
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-controls={`${selectId}-menu`}
          className="flex min-h-11 w-full min-w-0 items-center justify-between gap-3 rounded-[10px] border border-[color-mix(in_srgb,var(--color-primary)_20%,var(--color-border))] bg-[var(--color-bg-main)] px-3 py-2 text-start text-sm text-[var(--color-text-dark)] transition-colors hover:border-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-55"
        >
          <span className="min-w-0 truncate">
            {course?.title ?? t("انتخاب دوره")}
          </span>

          <span
            className={`shrink-0 transition-transform duration-200 ${
              isOpen ? "rotate-180" : ""
            }`}
          >
            <ComparisonIcon name="arrow" />
          </span>
        </button>

        <div
          ref={menuRef}
          id={`${selectId}-menu`}
          className="invisible absolute inset-x-4 top-full z-30 mt-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-main)] p-3 shadow-xl"
        >
          <div className="relative mb-3">
            <input
              ref={searchRef}
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t("جست‌وجوی دوره...")}
              className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-field)] px-3 py-2.5 text-sm text-[var(--color-text-dark)] outline-none transition-colors focus:border-[var(--color-primary)]"
            />
          </div>

          <div className="max-h-56 overflow-y-auto">
            {filteredCourses.length ? (
              filteredCourses.map((item) => {
                const isDisabled = item.id === otherCourse?.id;
                const isSelected = item.id === course?.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => handleSelect(item.id)}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-3 text-start text-sm transition-colors ${
                      isSelected
                        ? "bg-[var(--color-primary)]/10 text-[var(--color-primary)]"
                        : "text-[var(--color-text-dark)] hover:bg-[var(--color-bg-field)]"
                    } ${
                      isDisabled
                        ? "cursor-not-allowed opacity-40"
                        : "cursor-pointer"
                    }`}
                  >
                    <span className="min-w-0 truncate" dir="auto">
                      {item.title ?? t("دوره آموزشی")}
                    </span>

                    {isSelected && (
                      <span className="shrink-0 text-[var(--color-primary)]">
                        ✓
                      </span>
                    )}
                  </button>
                );
              })
            ) : (
              <p className="py-5 text-center text-sm text-[var(--color-text-muted)]">
                {t("دوره‌ای پیدا نشد")}
              </p>
            )}
          </div>
        </div>
      </div>

      {course ? (
        <>
          <div className="comparison-card-header min-w-0 p-[clamp(16px,2.5vw,28px)]">
            <div className="comparison-card-summary flex flex-wrap items-center justify-between gap-[10px]">
              <span className="comparison-course-symbol grid size-[42px] shrink-0 place-items-center rounded-xl border border-[color-mix(in_srgb,var(--color-primary)_20%,var(--color-border))] bg-[color-mix(in_srgb,var(--color-primary)_7%,var(--color-bg-main))] text-[color-mix(in_srgb,var(--color-primary)_78%,var(--color-text-dark))]">
                <ComparisonIcon name="book" />
              </span>

              <p
                className={`comparison-course-rating flex items-center gap-[5px] rounded-md px-[5px] py-0.5 text-[13px] text-[var(--color-text-muted)] transition-[background-color,box-shadow] duration-200 ${
                  ratingDiffers ? differenceClass : ""
                }`}
              >
                <span
                  aria-hidden="true"
                  className="text-lg text-[#a86503] dark:text-[var(--color-account-yellow)]"
                >
                  ★
                </span>

                {course.rating === null
                  ? t("بدون امتیاز")
                  : t("امتیاز {rating} از {max}", {
                      rating: formatNumber(course.rating),
                      max: formatNumber(5),
                    })}

                {differenceLabel(ratingDiffers)}
              </p>
            </div>

            <h3 className="my-4 text-[clamp(1.125rem,2vw,1.375rem)] font-extrabold leading-[1.55] [overflow-wrap:anywhere]">
              <bdi>{title}</bdi>
            </h3>

            <div
              className={`comparison-teacher flex items-center gap-[10px] rounded-[10px] p-1 [overflow-wrap:anywhere] transition-[background-color,box-shadow] duration-200 ${
                teacherDiffers ? differenceClass : ""
              }`}
            >
              <span className="comparison-teacher-avatar grid size-[35px] shrink-0 place-items-center rounded-full border border-[var(--color-border)] bg-[var(--color-bg-light)] text-sm text-[var(--color-text-muted)]">
                {course.teacher ? (
                  <bdi>{Array.from(course.teacher)[0]}</bdi>
                ) : (
                  <ComparisonIcon name="students" />
                )}
              </span>

              <div className="min-w-0">
                <p className="mb-[3px] text-xs text-[var(--color-text-muted)]">
                  {t("مدرس دوره")}
                </p>

                <strong className="text-sm font-semibold">
                  <bdi>{course.teacher ?? missing}</bdi>
                </strong>

                {differenceLabel(teacherDiffers)}
              </div>
            </div>
          </div>

          <dl className="comparison-details mx-[clamp(16px,2.5vw,28px)] border-t border-[var(--color-border)] pt-[7px]">
            {fields.map(({ key, label, icon, format }) => {
              const isDifferent = differs(key, format);

              return (
                <div
                  key={key}
                  className={`comparison-detail-row grid min-h-[47px] grid-cols-2 items-center gap-2 rounded-[5px] border-b border-dashed border-[var(--color-border)] px-[5px] py-2 text-[13px] [overflow-wrap:anywhere] transition-[background-color,box-shadow] duration-200 ${
                    isDifferent ? differenceClass : ""
                  }`}
                >
                  <dt className="flex items-center gap-[7px] text-[var(--color-text-muted)]">
                    <ComparisonIcon name={icon} className="size-4 shrink-0" />
                    <span>{t(label)}</span>
                  </dt>

                  <dd className="m-0 text-end font-semibold">
                    <bdi>{formatValue(course[key], format)}</bdi>
                    {differenceLabel(isDifferent)}
                  </dd>
                </div>
              );
            })}
          </dl>

          <div className="comparison-card-footer mt-auto flex flex-col gap-[13px] p-[clamp(16px,2.5vw,28px)]">
            <div
              className={`comparison-price flex min-h-[60px] flex-wrap items-center justify-between gap-x-3 gap-y-[7px] rounded-[11px] bg-[var(--color-bg-light)] p-3 text-[13px] text-[var(--color-text-muted)] transition-[background-color,box-shadow] duration-200 ${
                priceDiffers ? differenceClass : ""
              }`}
            >
              <span>{t("هزینه دوره")}</span>

              <p className="flex min-w-0 flex-wrap items-baseline gap-x-[6px] gap-y-1">
                <strong className="text-[clamp(1rem,2.3vw,1.5rem)] font-extrabold text-[color-mix(in_srgb,var(--color-primary)_78%,var(--color-text-dark))] [overflow-wrap:anywhere]">
                  {course.price === 0
                    ? t("رایگان")
                    : formatValue(course.price, "number")}
                </strong>

                {course.price > 0 && <span>{t("تومان")}</span>}
                {differenceLabel(priceDiffers)}
              </p>
            </div>

            <Link
              className="comparison-select-button flex min-h-12 items-center justify-between gap-[9px] rounded-[11px] border border-[#ad8406] bg-[var(--color-account-yellow)] px-3 py-[9px] text-sm font-bold text-[#262418] transition-[transform,background-color] duration-200 hover:-translate-y-0.5 hover:bg-[color-mix(in_srgb,var(--color-account-yellow)_82%,white)] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-[3px]"
              to={`/courses/${encodeURIComponent(course.id)}`}
              aria-label={t("مشاهدهٔ دورهٔ {title}", { title })}
            >
              <span>{t("مشاهده دوره")}</span>

              <span className="comparison-button-arrow grid size-[29px] shrink-0 place-items-center rounded-lg bg-[#262418] text-[var(--color-account-yellow)]">
                <ComparisonIcon
                  name="arrow"
                  className="ltr:scale-x-[-1] rtl:scale-x-100"
                />
              </span>
            </Link>
          </div>
        </>
      ) : (
        <p className="comparison-card-placeholder grid min-h-[200px] place-content-center justify-items-center gap-[14px] p-6 text-center text-[15px]">
          {t("برای مقایسه به دو دورهٔ متفاوت نیاز است.")}
        </p>
      )}
    </article>
  );
};

export default CourseComparisonCard;
