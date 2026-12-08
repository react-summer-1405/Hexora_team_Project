import useLocale, { useApiText } from "../../hooks/useLocale";
import { useState, useEffect } from "react";
import { Skeleton } from "@heroui/react";
import { useProfile } from "../../../hooks/dashboard/userProfile";
import dayjs from "dayjs";
import jalaliday from "jalaliday";

import dateIcon from "../../../assets/images/dashboard/date-dash.png";
import watchIcon from "../../../assets/images/dashboard/watch-dash.png";

dayjs.extend(jalaliday);

const jalaliMonths = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
];

const toPersianDigits = (value) =>
  String(value).replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);

export default function WelcomeHeader() {
  const { t, language, locale } = useLocale();
  const apiText = useApiText();
  const { data: profile, isLoading } = useProfile();
  const [currentTime, setCurrentTime] = useState(() => dayjs());

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(dayjs());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const jalaliDate = currentTime.calendar("jalali");

  const formattedDate = language === "en" ? currentTime.toDate().toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" }) : `${toPersianDigits(jalaliDate.date())} ${
    jalaliMonths[jalaliDate.month()]
  } ${toPersianDigits(jalaliDate.year())}`;

  const formattedTime = language === "en" ? currentTime.format("HH:mm") : toPersianDigits(currentTime.format("HH:mm"));

  return (
    <div className="flex w-full min-w-0 flex-col gap-4 p-6 lg:flex-1">
      <div className="flex min-w-0 flex-col text-start">
        {isLoading ? (
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <Skeleton className="h-6 w-48 rounded-lg">
                <div className="h-6 w-full rounded-lg bg-default-200"></div>
              </Skeleton>
              <span>👋</span>
            </div>
            <Skeleton className="h-4 w-64 rounded-lg">
              <div className="h-4 w-full rounded-lg bg-default-200"></div>
            </Skeleton>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2 text-lg font-bold text-text-dark md:text-xl">
            <span className="min-w-0">
              {t("سلام {name}، روزت بخیر", { name: apiText([profile?.fName, profile?.lName].filter(Boolean).join(" "), { name: true }) || t("کاربر") })}
            </span>
            <span>👋</span>
            <span className="basis-full text-xs font-normal text-text-muted lg:basis-auto">
              {apiText(profile?.userAbout) || t("امیدوارم امروز روز خوبی رو داشته باشید")}
            </span>
          </div>
        )}
      </div>

      <div
        className="mt-2 flex w-full flex-wrap items-center gap-x-[56px] gap-y-4"
        
      >
        <div className="flex shrink-0 items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-bg-field">
            <img
              src={watchIcon}
              alt={t("ساعت")}
              className="h-10 w-10 object-contain"
            />
          </div>

          <div className="flex flex-col gap-1 text-start">
            <span className="text-[14px] font-medium text-text-muted">
              {t("ساعت")}
            </span>
            {isLoading ? (
              <Skeleton className="h-5 w-16 rounded-lg">
                <div className="h-5 w-full rounded-lg bg-default-200"></div>
              </Skeleton>
            ) : (
              <span className="whitespace-nowrap text-[16px] font-semibold text-text-dark">
                {formattedTime}
              </span>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-bg-field">
            <img
              src={dateIcon}
              alt={t("تاریخ")}
              className="h-10 w-10 object-contain"
            />
          </div>

          <div className="flex flex-col gap-1 text-start">
            <span className="text-[14px] font-medium text-text-muted">
              {t("تاریخ")}
            </span>
            {isLoading ? (
              <Skeleton className="h-5 w-24 rounded-lg">
                <div className="h-5 w-full rounded-lg bg-default-200"></div>
              </Skeleton>
            ) : (
              <span className="whitespace-nowrap text-[16px] font-semibold text-text-dark">
                {formattedDate}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
