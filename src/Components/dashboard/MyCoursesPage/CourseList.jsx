
import useLocale, { useApiText } from "../../hooks/useLocale";
import { useState, useEffect } from "react";
import { Skeleton } from "@heroui/react";

import viewIcon from "../../../assets/icons/dashboard/view.png";
import DetailModal from "../../common/DetailModal/DetailModal";
import defaultReactImg from "../../../assets/images/react.png";

export default function CourseList({ courses, isLoading, isError }) {
  const { t, locale } = useLocale();
  const apiText = useApiText();

  const [imageStates, setImageStates] = useState({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  const handleOpenModal = (item) => {
    setSelectedItem(item);
    setIsModalOpen(true);
  };

  useEffect(() => {
    if (!Array.isArray(courses) || courses.length === 0) return;

    const cleanups = [];

    courses.forEach((item, index) => {
      const currentId = item.id ?? item.courseId ?? index;

       
      const itemKey = `${currentId}-${index}`;

      const imageUrl =
        item.tumbImageAddress ||
        item.course?.tumbImageAddress ||
        item.course?.imageAddress ||
        item.imageAddress ||
        defaultReactImg;

      setImageStates((prev) => ({
        ...prev,
        [itemKey]: {
          isLoading: true,
          hasError: false,
          src: "",
        },
      }));

      const img = new window.Image();

      let isFinished = false;

      const timeoutId = setTimeout(() => {
        if (isFinished) return;

        isFinished = true;
        img.onload = null;
        img.onerror = null;

        setImageStates((prev) => ({
          ...prev,
          [itemKey]: {
            isLoading: false,
            hasError: true,
            src: defaultReactImg,
          },
        }));
      }, 1500);

      img.onload = () => {
        if (isFinished) return;

        isFinished = true;
        clearTimeout(timeoutId);

        setImageStates((prev) => ({
          ...prev,
          [itemKey]: {
            isLoading: false,
            hasError: false,
            src: imageUrl,
          },
        }));
      };

      img.onerror = () => {
        if (isFinished) return;

        isFinished = true;
        clearTimeout(timeoutId);

        setImageStates((prev) => ({
          ...prev,
          [itemKey]: {
            isLoading: false,
            hasError: true,
            src: defaultReactImg,
          },
        }));
      };

      img.src = imageUrl;

      cleanups.push(() => {
        clearTimeout(timeoutId);
        img.onload = null;
        img.onerror = null;
      });
    });

    return () => {
      cleanups.forEach((cleanup) => cleanup());
    };
  }, [courses]);

  if (isError) {
    return (
      <div className="py-10 text-center text-sm font-medium text-danger">
        {t("خطا در دریافت اطلاعات. لطفا دوباره تلاش کنید.")}
      </div>
    );
  }

  return (
    <div
      className="flex flex-col gap-6 rounded-[24px] bg-bg-light p-4 pb-6 lg:p-6 lg:pb-8"
      
    >
      <div className="hidden h-[44px] items-center rounded-2xl bg-bg-main px-4 text-center text-sm font-medium text-text-muted lg:grid lg:grid-cols-[60px_1.5fr_1.5fr_1fr_1fr_110px_40px]">
        <span>#</span>
        <span className="text-start">{t("نام")}</span>
        <span>{t("مدرس")}</span>
        <span>{t("تاریخ برگزاری")}</span>
        <span>{t("تاریخ اتمام")}</span>
        <span>{t("وضعیت پرداخت")}</span>
        <span></span>
      </div>

      <div className="flex flex-col gap-4 lg:gap-8">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, index) => (
            <div
              key={`skeleton-${index}`}
              className="flex flex-col gap-3 rounded-2xl bg-bg-main p-4 shadow-sm lg:grid lg:grid-cols-[60px_1.5fr_1.5fr_1fr_1fr_110px_40px] lg:items-center lg:gap-0 lg:bg-transparent lg:p-0 lg:text-center lg:shadow-none"
            >
              <div className="hidden lg:block">
                <Skeleton className="mx-auto h-12 w-12 rounded-[14px]">
                  <div className="h-full w-full rounded-[14px] bg-default-200" />
                </Skeleton>
              </div>

              <div className="flex items-center gap-3 lg:block lg:text-start">
                <Skeleton className="h-14 w-14 shrink-0 rounded-[14px] lg:hidden">
                  <div className="h-full w-full rounded-[14px] bg-default-200" />
                </Skeleton>

                <div className="flex w-full flex-col gap-2">
                  <Skeleton className="h-4 w-3/4 rounded-lg">
                    <div className="h-4 w-full rounded-lg bg-default-200" />
                  </Skeleton>

                  <Skeleton className="h-3 w-1/2 rounded-lg lg:hidden">
                    <div className="h-3 w-full rounded-lg bg-default-200" />
                  </Skeleton>
                </div>
              </div>

              <Skeleton className="hidden h-4 w-3/4 rounded-lg lg:mx-auto lg:block">
                <div className="h-4 w-full rounded-lg bg-default-200" />
              </Skeleton>

              <div className="flex items-center justify-between gap-3 border-t border-bg-main pt-3 lg:contents lg:border-none lg:pt-0">
                <Skeleton className="h-4 w-24 rounded-lg lg:mx-auto">
                  <div className="h-4 w-full rounded-lg bg-default-200" />
                </Skeleton>

                <div className="flex items-center justify-center lg:mx-auto">
                  <Skeleton className="h-6 w-20 rounded-full">
                    <div className="h-6 w-full rounded-full bg-default-200" />
                  </Skeleton>
                </div>

                <div className="flex items-center justify-end lg:justify-center">
                  <Skeleton className="h-[24px] w-[24px] rounded-full">
                    <div className="h-[24px] w-[24px] rounded-full bg-default-200" />
                  </Skeleton>
                </div>
              </div>
            </div>
          ))
        ) : !courses || courses.length === 0 ? (
          <div className="py-10 text-center text-sm text-gray-500">
            {t("هیچ دوره‌ای یافت نشد.")}
          </div>
        ) : (
          courses.map((item, index) => {
            const currentId = item.id ?? item.courseId ?? index;
            const itemKey = `${currentId}-${index}`;

            const title =
              item.courseTitle || item.course?.title || t("بدون عنوان");

            const teacher =
              item.fullName ||
              `${item.course?.teacher?.fName || ""} ${
                item.course?.teacher?.lName || ""
              }`.trim() ||
              "-";

            const startTime = item.course?.startTime;
            const endTime = item.course?.endTime;

            const paymentStatus = item.paymentStatus || "نامشخص";

            const imgState = imageStates[itemKey] || {
              isLoading: true,
              hasError: false,
              src: "",
            };

            return (
              <div
                key={itemKey}
                className="flex flex-col gap-3 rounded-2xl bg-bg-main p-4 shadow-sm lg:grid lg:grid-cols-[60px_1.5fr_1.5fr_1fr_1fr_110px_40px] lg:items-center lg:gap-0 lg:bg-transparent lg:p-0 lg:text-center lg:shadow-none"
              >
                <div className="hidden lg:block">
                  <div
                    className={`mx-auto flex h-12 w-12 items-center justify-center rounded-[14px] shadow-sm ${
                      imgState.hasError ? "bg-[#87DFFF]" : "bg-gray-100"
                    }`}
                  >
                    {imgState.isLoading ? (
                      <div className="h-full w-full animate-pulse rounded-[14px] bg-gray-200" />
                    ) : (
                      <img
                        src={imgState.src}
                        alt={title}
                        className={`h-full w-full rounded-[14px] ${
                          imgState.hasError
                            ? "object-contain p-2"
                            : "object-cover"
                        }`}
                      />
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 lg:block lg:text-start">
                  <div
                    className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-[14px] shadow-sm lg:hidden ${
                      imgState.hasError ? "bg-[#87DFFF]" : "bg-gray-100"
                    }`}
                  >
                    {imgState.isLoading ? (
                      <div className="h-full w-full animate-pulse rounded-[14px] bg-gray-200" />
                    ) : (
                      <img
                        src={imgState.src}
                        alt={title}
                        className={`h-full w-full rounded-[14px] ${
                          imgState.hasError
                            ? "object-contain p-2"
                            : "object-cover"
                        }`}
                      />
                    )}
                  </div>

                  <span className="truncate text-sm font-bold text-text-dark">
                    {title}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm font-bold text-text-dark lg:block">
                  <span className="text-xs font-normal text-gray-500 lg:hidden">
                    {t("مدرس:")}
                  </span>
                  <span>{teacher}</span>
                </div>

                <div className="flex items-center justify-between text-sm font-medium text-text-dark lg:block">
                  <span className="text-xs font-normal text-gray-500 lg:hidden">
                    {t("تاریخ برگزاری:")}
                  </span>
                  <span>
                    {startTime
                      ? new Date(startTime).toLocaleDateString(locale)
                      : t("ثبت نشده")}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm font-medium text-text-dark lg:block">
                  <span className="text-xs font-normal text-gray-500 lg:hidden">
                    {t("تاریخ اتمام:")}
                  </span>
                  <span>
                    {endTime
                      ? new Date(endTime).toLocaleDateString(locale)
                      : t("ثبت نشده")}
                  </span>
                </div>

                <div className="mt-2 flex items-center justify-between border-t border-border pt-3 lg:mt-0 lg:contents lg:border-none lg:pt-0">
                  <div className="flex items-center justify-start lg:mx-auto lg:justify-center">
                    <span className="rounded-full bg-[#F43DF4] px-4 py-1.5 text-[11px] font-medium tracking-wide text-white">
                      {apiText(String(paymentStatus))}
                    </span>
                  </div>

                  <div className="flex items-center justify-end lg:justify-center">
                    <button
                      type="button"
                      className="transition-opacity hover:opacity-75"
                      aria-label={t("مشاهده جزئیات دوره")}
                      onClick={() => handleOpenModal(item)}
                    >
                      <img
                        src={viewIcon}
                        alt={t("مشاهده")}
                        className="h-[24px] w-[24px]"
                      />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <DetailModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        data={selectedItem}
        type="course"
      />
    </div>
  );
}
