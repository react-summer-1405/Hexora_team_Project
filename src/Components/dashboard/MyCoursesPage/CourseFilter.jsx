
import useLocale from "../../hooks/useLocale";
import React from "react";
import * as DatePickerModule from "react-multi-date-picker";
import { getCalendar } from "../../../core/i18n/calendar";

import searchBtnIcon from "../../../assets/icons/dashboard/search-01-stroke-rounded 2.png";
import searchLabelIcon from "../../../assets/icons/dashboard/search-01-stroke-rounded 1.png";
import calendarIcon from "../../../assets/icons/dashboard/calendar.svg";

const DatePickerComponent = [
  DatePickerModule.default?.default,
  DatePickerModule.default,
  DatePickerModule.DatePicker,
].find(
  (component) =>
    typeof component === "function" ||
    (typeof component === "object" &&
      component !== null &&
      "$$typeof" in component),
);

export default function CourseFilter({
  searchText,
  setSearchText,
  setCurrentPage,
  dateRange = [],
  setDateRange,
}) {
  const { t, language, direction } = useLocale();

  const handleSubmit = (e) => {
    e.preventDefault();
    setCurrentPage(1);
  };

  const handleDateChange = (dates) => {
    if (Array.isArray(dates)) {
      setDateRange(dates);
      setCurrentPage(1);
    }
  };

  const handleClearDate = () => {
    setDateRange([]);
    setCurrentPage(1);
  };

  return (
    <div className="mb-6 flex flex-col gap-6">
      <h2 className="text-start text-xl font-bold text-text-dark">
        {t("دوره من")}
      </h2>

      <div className="flex flex-col gap-6 xl:flex-row xl:items-center">
         
        <div className="flex min-w-0 flex-col gap-3">
          <div className="flex items-center gap-1 text-text-dark">
            <img
              src={searchLabelIcon}
              alt={t("جستجو")}
              className="h-[24px] w-[24px] dark:invert"
            />

            <span className="text-sm font-bold">
              {t("جستجو")}
            </span>
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex h-12 w-full items-center rounded-[16px] border border-border bg-bg-field transition-colors xl:w-auto"
          >
            <input
              type="text"
              placeholder={t("دوره مورد نظر را جستجو کنید...")}
              value={searchText}
              onChange={(e) => {
                setSearchText(e.target.value);
                setCurrentPage(1);
              }}
              className="min-w-0 flex-1 bg-transparent px-4 pr-6 text-xs font-medium text-text-dark outline-none placeholder:text-text-muted lg:w-64 lg:flex-none"
            />

            <button
              type="submit"
              aria-label={t("جستجو")}
              className="flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-[16px] bg-primary text-text-white shadow-sm transition-colors hover:bg-primary-hover"
            >
              <img
                src={searchBtnIcon}
                alt={t("جستجو")}
                className="h-[24px] w-[24px] brightness-0 invert"
              />
            </button>
          </form>
        </div>

         
        <div className="flex min-w-0 flex-col gap-3">
          <div className="flex items-center gap-1 text-text-dark">
            <img
              src={calendarIcon}
              alt={t("تقویم")}
              className="h-[24px] w-[24px] dark:invert"
            />

            <span className="text-base font-medium">
              {t("تاریخ برگزاری - اتمام")}
            </span>
          </div>

          <div className="flex w-full min-w-0 flex-col gap-2 xl:w-[320px]">
            {DatePickerComponent && (
              <DatePickerComponent
                value={dateRange.map((date) => date.toDate())}
                onChange={handleDateChange}
                range
                rangeHover
                {...getCalendar(language)}
                dateSeparator={t(" تا ")}
                placeholder={t("انتخاب بازه تاریخ")}
                inputClass="h-12 w-full rounded-[16px] border border-border bg-bg-field px-6 text-xs font-medium text-text-dark outline-none placeholder:text-text-muted text-start transition-colors"
                containerClassName="w-full"
                calendarPosition={
                  direction === "rtl" ? "bottom-right" : "bottom-left"
                }
                zIndex={1000}
                editable={false}
              />
            )}

            {dateRange.length === 1 && (
              <span className="text-xs text-text-muted">
                {t("لطفاً تاریخ پایان را هم انتخاب کنید.")}
              </span>
            )}

            {dateRange.length > 0 && (
              <button
                type="button"
                onClick={handleClearDate}
                className="w-fit text-xs font-medium text-danger transition-colors hover:opacity-75"
              >
                {t("پاک کردن فیلتر تاریخ")}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
