
import React, { useState, useEffect, useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";

import useLocale, { useApiText } from "../../hooks/useLocale";
import defaultReactImg from "../../../assets/images/react.png";

export default function DetailModal({ isOpen, onClose, data, type }) {
  const { t, locale, formatNumber } = useLocale();
  const apiText = useApiText();

  const backdropRef = useRef(null);
  const modalRef = useRef(null);

  const [imgSrc, setImgSrc] = useState(defaultReactImg);
  const [hasImageError, setHasImageError] = useState(false);
  const [isImgLoading, setIsImgLoading] = useState(true);

  const isCourse = type === "course";

   
  useGSAP(
    () => {
      if (!isOpen || !modalRef.current || !backdropRef.current) return;

      gsap.fromTo(
        backdropRef.current,
        { autoAlpha: 0 },
        {
          autoAlpha: 1,
          duration: 0.3,
          ease: "power2.out",
        },
      );

      gsap.fromTo(
        modalRef.current,
        {
          autoAlpha: 0,
          y: 35,
          scale: 0.96,
        },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 0.45,
          delay: 0.05,
          ease: "power3.out",
        },
      );
    },
    {
      dependencies: [isOpen],
      revertOnUpdate: true,
    },
  );

   
  useEffect(() => {
    if (!data || !isOpen) return;

    const imageUrl = isCourse
      ? data.imageAddress ||
        data.tumbImageAddress ||
        data.course?.tumbImageAddress
      : data.currentImageAddressTumb ||
        data.news?.currentImageAddressTumb;

    setImgSrc(defaultReactImg);
    setIsImgLoading(true);
    setHasImageError(false);

    if (!imageUrl) {
      setHasImageError(true);
      setIsImgLoading(false);
      return;
    }

    let isFinished = false;

    const img = new window.Image();

    const timeoutId = setTimeout(() => {
      if (isFinished) return;

      isFinished = true;
      setImgSrc(defaultReactImg);
      setHasImageError(true);
      setIsImgLoading(false);
    }, 1500);

    img.onload = () => {
      if (isFinished) return;

      isFinished = true;
      clearTimeout(timeoutId);

      setImgSrc(imageUrl);
      setHasImageError(false);
      setIsImgLoading(false);
    };

    img.onerror = () => {
      if (isFinished) return;

      isFinished = true;
      clearTimeout(timeoutId);

      setImgSrc(defaultReactImg);
      setHasImageError(true);
      setIsImgLoading(false);
    };

    img.src = imageUrl;

    return () => {
      isFinished = true;
      clearTimeout(timeoutId);
      img.onload = null;
      img.onerror = null;
    };
  }, [data, isOpen, isCourse]);

  if (!isOpen || !data) return null;

   
  const title = isCourse
    ? data.courseTitle || data.title || data.course?.courseTitle
    : data.title || data.news?.title;

  const description = isCourse
    ? data.course?.describe ||
      data.course?.miniDescribe ||
      data.miniDescribe ||
      t("توضیحی ثبت نشده است.")
    : data.news?.miniDescribe ||
      data.miniDescribe ||
      t("توضیحی ثبت نشده است.");

  const author = isCourse
    ? data.teacheName || data.teacherName || data.course?.teacherName
    : data.auther || data.author;

  const price = isCourse
    ? data.cost ?? data.course?.cost
    : null;

  const capacity = isCourse
    ? data.course?.capacity
    : null;

  const startDate = isCourse
    ? data.course?.startTime || data.startTime
    : data.news?.insertDate;

  const endDate = isCourse
    ? data.course?.endTime || data.endTime
    : data.news?.updateDate;

  const level = isCourse
    ? data.course?.levelName || data.levelName || "پیشرفته"
    : null;

  const keywords = !isCourse ? data.news?.keyword : null;

  const isActive = !isCourse
    ? data.news?.active
    : data.course?.active;

  const formatDate = (date) => {
    if (!date) return t("نامشخص");

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return t("نامشخص");
    }

    return parsedDate.toLocaleDateString(locale);
  };

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      role="presentation"
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-label={apiText(title) || t("جزئیات")}
        dir="auto"
        className="relative w-full max-w-3xl overflow-hidden rounded-[24px] border border-border bg-bg-main shadow-2xl"
      >
         
        <button
          type="button"
          onClick={onClose}
          aria-label={t("بستن")}
          className="absolute end-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-bg-main/90 text-text-dark shadow-sm backdrop-blur-md transition-colors hover:bg-danger hover:text-white"
        >
          ✕
        </button>

         
        <div
          className={`flex h-56 w-full items-center justify-center sm:h-64 ${
            hasImageError ? "bg-[#87DFFF]" : "bg-bg-field"
          }`}
        >
          {isImgLoading ? (
            <div className="h-full w-full animate-pulse bg-bg-lightGray" />
          ) : (
            <img
              src={imgSrc}
              alt={apiText(title) || t("تصویر")}
              className={`h-full w-full ${
                hasImageError
                  ? "object-contain p-8"
                  : "object-cover"
              }`}
            />
          )}
        </div>

         
        <div className="flex max-h-[55vh] flex-col gap-5 overflow-y-auto p-6 md:p-8">
           
          <div className="flex items-start justify-between gap-4">
            <h2 className="text-xl font-bold text-text-dark md:text-2xl">
              {apiText(title) || t("بدون عنوان")}
            </h2>

            <span className="shrink-0 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-bold text-primary">
              {isCourse ? t("دوره آموزشی") : t("مقاله")}
            </span>
          </div>

           
          <div className="grid grid-cols-2 gap-x-6 gap-y-4 rounded-2xl border border-border bg-bg-field p-5 text-sm md:grid-cols-3">
             
            <div className="flex flex-col gap-1">
              <span className="text-xs text-text-muted">
                {isCourse ? t("مدرس:") : t("نویسنده:")}
              </span>

              <span className="font-bold text-text-dark">
                {author || t("نامشخص")}
              </span>
            </div>

            {isCourse && (
              <>
                 
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-text-muted">
                    {t("قیمت دوره:")}
                  </span>

                  <span className="font-bold text-primary">
                    {price != null && Number(price) > 0
                      ? t("{count} تومان", {
                          count: formatNumber(price),
                        })
                      : t("رایگان")}
                  </span>
                </div>

                 
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-text-muted">
                    {t("ظرفیت:")}
                  </span>

                  <span className="font-bold text-text-dark">
                    {capacity != null
                      ? t("{count} نفر", {
                          count: formatNumber(capacity),
                        })
                      : t("نامشخص")}
                  </span>
                </div>

                 
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-text-muted">
                    {t("سطح دوره:")}
                  </span>

                  <span className="font-bold text-text-dark">
                    {apiText(level)}
                  </span>
                </div>
              </>
            )}

            {!isCourse && (
              <div className="flex flex-col gap-1">
                <span className="text-xs text-text-muted">
                  {t("وضعیت:")}
                </span>

                <span
                  className={`font-bold ${
                    isActive
                      ? "text-primary"
                      : "text-danger"
                  }`}
                >
                  {isActive ? t("فعال") : t("غیرفعال")}
                </span>
              </div>
            )}

             
            <div className="flex flex-col gap-1">
              <span className="text-xs text-text-muted">
                {isCourse ? t("تاریخ شروع:") : t("تاریخ انتشار:")}
              </span>

              <span className="font-bold text-text-dark">
                {formatDate(startDate)}
              </span>
            </div>

             
            <div className="flex flex-col gap-1">
              <span className="text-xs text-text-muted">
                {isCourse ? t("تاریخ پایان:") : t("آخرین ویرایش:")}
              </span>

              <span className="font-bold text-text-dark">
                {formatDate(endDate)}
              </span>
            </div>

             
            {!isCourse && keywords && (
              <div className="col-span-2 flex flex-col gap-1 md:col-span-3">
                <span className="text-xs text-text-muted">
                  {t("کلمات کلیدی:")}
                </span>

                <span className="font-bold text-primary">
                  {apiText(keywords)}
                </span>
              </div>
            )}
          </div>

           
          <div className="mt-2 border-t border-border pt-5">
            <h3 className="mb-3 text-base font-bold text-text-dark">
              {t("توضیحات:")}
            </h3>

            <p className="text-justify text-sm leading-8 text-text-muted">
              {apiText(description)}
            </p>
          </div>
        </div>

         
        <div className="border-t border-border bg-bg-main p-4 md:px-8 md:py-5">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl bg-primary py-3.5 text-sm font-bold text-text-white transition-colors hover:bg-primary-hover"
          >
            {t("بستن و بازگشت")}
          </button>
        </div>
      </div>
    </div>
  );
}
