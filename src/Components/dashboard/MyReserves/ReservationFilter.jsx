
import useLocale from "../../hooks/useLocale";
import React from "react";
import * as DatePickerModule from "react-multi-date-picker";
import { getCalendar } from "../../../core/i18n/calendar";

import searchBtnIcon from "../../../assets/icons/dashboard/search-01-stroke-rounded 2.png";
import searchLabelIcon from "../../../assets/icons/dashboard/search-01-stroke-rounded 1.png";
import calendarIcon from "../../../assets/icons/dashboard/calendar.svg";
import cancelIcon from "../../../assets/icons/dashboard/cancel-01.png";

const DatePicker =
  DatePickerModule.default?.default ||
  DatePickerModule.default ||
  DatePickerModule.DatePicker;

export default function ReservationFilter({
  searchText,
  setSearchText,
  filterStatus,
  setFilterStatus,
  dateRange = [],
  setDateRange,
  setCurrentPage,
}) {
  const { t, language, direction } = useLocale();

  const handleDateChange = (dates) => {
    setDateRange(Array.isArray(dates) ? dates : []);
    setCurrentPage(1);
  };

  const clearDateRange = () => {
    setDateRange([]);
    setCurrentPage(1);
  };

  return (
    <div className="mb-6 flex flex-col gap-6">
      <h2 className="text-start text-xl font-bold text-text-dark">
        {t("رزرو من")}
      </h2>

      <div className="flex flex-col gap-6 xl:flex-row xl:flex-wrap xl:items-end">
         
        <div className="flex min-w-0 flex-col gap-3">
          <div className="flex items-center gap-1 text-text-dark">
            <img
              src={searchLabelIcon}
              alt={t("جست‌وجو")}
              className="h-[24px] w-[24px] dark:invert"
            />

            <span className="text-sm font-bold">
              {t("جست‌وجو")}
            </span>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setCurrentPage(1);
            }}
            className="flex h-[48px] w-full items-center rounded-[16px] border border-border bg-bg-field transition-colors xl:w-[340px]"
          >
            <input
              type="text"
              placeholder={t("دوره مورد نظر را جست‌وجو کنید...")}
              value={searchText}
              onChange={(e) => {
                setSearchText(e.target.value);
                setCurrentPage(1);
              }}
              className="min-w-0 flex-1 bg-transparent px-4 pr-6 text-xs font-medium text-text-dark outline-none placeholder:text-text-muted"
            />

            <button
              type="submit"
              aria-label={t("جست‌وجو")}
              className="flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-[16px] bg-primary text-text-white shadow-sm transition-colors hover:bg-primary-hover"
            >
              <img
                src={searchBtnIcon}
                alt={t("جست‌وجو")}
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

            <span className="text-sm font-bold">
              {t("تاریخ برگزاری - اتمام")}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative w-full xl:min-w-[240px]">
              <DatePicker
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
            </div>

            {dateRange.length > 0 && (
              <button
                type="button"
                onClick={clearDateRange}
                aria-label={t("پاک کردن")}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-bg-field transition-colors hover:bg-bg-lightGray"
              >
                <img
                  src={cancelIcon}
                  alt={t("پاک کردن")}
                  className="h-[16px] w-[16px] dark:invert"
                />
              </button>
            )}
          </div>
        </div>

         
        <div className="flex flex-wrap items-center justify-start gap-3 pb-2 lg:pb-1">
          <span className="text-sm font-bold text-text-dark">
            {t("وضعیت")}
          </span>

           
          <button
            type="button"
            onClick={() => {
              setFilterStatus(
                filterStatus === "approved" ? null : "approved",
              );
              setCurrentPage(1);
            }}
            className={`flex h-10 items-center justify-center gap-2 rounded-full border bg-bg-main px-5 text-sm font-medium transition-all ${
              filterStatus === "approved"
                ? "border-primary bg-primary/10 text-primary"
                : "border-border text-text-dark hover:bg-bg-field"
            }`}
          >
            {t("تایید شده")}

            {filterStatus === "approved" && (
              <img
                src={cancelIcon}
                alt={t("لغو")}
                className="h-[16px] w-[16px] dark:invert"
              />
            )}
          </button>

           
          <button
            type="button"
            onClick={() => {
              setFilterStatus(
                filterStatus === "unapproved" ? null : "unapproved",
              );
              setCurrentPage(1);
            }}
            className={`flex h-10 items-center justify-center gap-2 rounded-full border bg-bg-main px-5 text-sm font-medium transition-all ${
              filterStatus === "unapproved"
                ? "border-danger bg-danger/10 text-danger"
                : "border-border text-text-dark hover:bg-bg-field"
            }`}
          >
            {t("تایید نشده")}

            {filterStatus === "unapproved" && (
              <img
                src={cancelIcon}
                alt={t("لغو")}
                className="h-[16px] w-[16px] dark:invert"
              />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
