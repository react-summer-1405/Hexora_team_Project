import useLocale from "../../hooks/useLocale";
import { useState } from "react";
import { Calendar } from "react-multi-date-picker";
import DateObject from "react-date-object";
import { getCalendar } from "../../../core/i18n/calendar";

import searchBtnIcon from "../../../assets/icons/dashboard/search-01-stroke-rounded 2.png";
import searchLabelIcon from "../../../assets/icons/dashboard/search-01-stroke-rounded 1.png";
import calendarIcon from "../../../assets/icons/dashboard/calendar.svg";
import cancelIcon from "../../../assets/icons/dashboard/cancel-01.png";

export default function FavoriteBlogFilter({
  searchText,
  setSearchText,
  setCurrentPage,
  dateRange,
  setDateRange,
}) {
  const { t, language, direction } = useLocale();
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  const isPersian = language;

  const handleDateChange = (dates) => {
    const selectedDates = Array.isArray(dates) ? dates : dates ? [dates] : [];

    setDateRange(selectedDates);
    setCurrentPage(1);

    if (selectedDates.length === 2) {
      setIsCalendarOpen(false);
    }
  };

  const clearDateRange = () => {
    setDateRange([]);
    setCurrentPage(1);
    setIsCalendarOpen(false);
  };

  const getDateLabel = () => {
    if (!dateRange.length) return t("انتخاب بازه تاریخ");

    const calendar = getCalendar(language);

    const labels = dateRange.map((date) =>
      new DateObject({
        ...calendar,
        date: date.toDate(),
      }).format(),
    );

    return labels.length === 2
      ? labels.join(t(" تا "))
      : `${labels[0]}${t(" تا ")}...`;
  };

  return (
    <div className="mb-6 flex flex-col gap-6" dir={direction}>
      <h2 className="text-start text-xl font-bold text-text-dark">
        {t("بلاگ های موردعلاقه")}
      </h2>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-end">
        <div className="flex flex-col gap-4 md:flex-row md:items-end">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-1 text-text-dark">
              <img
                src={searchLabelIcon}
                alt={t("جست‌وجو")}
                className="h-6 w-6 dark:invert"
              />
              <span className="text-sm font-bold">{t("جست‌وجو")}</span>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setCurrentPage(1);
              }}
              className="flex h-12 w-full items-center rounded-2xl border border-border bg-bg-field transition-colors xl:w-[340px]"
            >
              <input
                type="text"
                placeholder={t("مورد نظر را جست‌وجو کنید...")}
                value={searchText}
                onChange={(e) => {
                  setSearchText(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full bg-transparent px-4 text-xs font-medium text-text-dark outline-none placeholder:text-text-muted"
              />

              <button
                type="submit"
                aria-label={t("جست‌وجو")}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-white shadow-sm transition-colors hover:bg-primary-hover"
              >
                <img
                  src={searchBtnIcon}
                  alt=""
                  className="h-6 w-6 brightness-0 invert"
                />
              </button>
            </form>
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-1 text-text-dark">
              <img
                src={calendarIcon}
                alt={t("تقویم")}
                className="h-6 w-6 dark:invert"
              />

              <span className="text-sm font-bold">
                {t("تاریخ برگزاری - اتمام")}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative w-full md:min-w-[260px]">
                <button
                  type="button"
                  onClick={() => setIsCalendarOpen((prev) => !prev)}
                  className="flex h-12 w-full items-center justify-between rounded-2xl border border-border bg-bg-field px-6 text-start text-xs font-medium text-text-dark transition-colors hover:bg-bg-lightGray"
                >
                  <span>{getDateLabel()}</span>

                  <img
                    src={calendarIcon}
                    alt=""
                    className="h-[18px] w-[18px] dark:invert"
                  />
                </button>

                {isCalendarOpen && (
                  <div className="absolute start-0 top-[56px] z-[1000] rounded-2xl border border-border bg-bg-main p-3 shadow-xl">
                    <Calendar
                      value={dateRange.map((date) => date.toDate())}
                      onChange={handleDateChange}
                      range
                      rangeHover
                      calendar={isPersian ? "persian" : "gregorian"}
                      locale={getCalendar(language).locale}
                      calendarPosition={
                        direction === "rtl" ? "bottom-right" : "bottom-left"
                      }
                      {...getCalendar(language)}
                    />
                  </div>
                )}
              </div>

              {dateRange.length > 0 && (
                <button
                  type="button"
                  onClick={clearDateRange}
                  aria-label={t("پاک کردن تاریخ")}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-bg-field transition-colors hover:bg-bg-lightGray"
                >
                  <img
                    src={cancelIcon}
                    alt=""
                    className="h-4 w-4 dark:invert"
                  />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
