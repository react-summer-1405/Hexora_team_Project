
import { useState, useEffect, useMemo } from "react";
import useLocale, { useApiText } from "../../hooks/useLocale";
import { Skeleton } from "@heroui/react";
import viewIcon from "../../../assets/icons/dashboard/view.png";
import cancelIcon from "../../../assets/icons/dashboard/cancel-01.png";
import DetailModal from "../../common/DetailModal/DetailModal";
import ConfirmModal from "../../common/ConfirmModal/ConfirmModal";
import Api_client from "../../../core/interceptor/interceptor";
import defaultReactImg from "../../../assets/images/react.png";

const getItemKey = (favorite, index = 0) =>
  String(favorite.favoriteId || favorite.courseId || favorite.id || index);

const removeCourseFavorite = async (favorite) => {
  const favoriteId = favorite.favoriteId || favorite.id;
  const courseId = favorite.courseId || favorite.course?.id;
  const targetId = favoriteId || courseId;

  const candidates = [
    {
      url: "/Course/DeleteCourseFavorite",
      config: {
        params: {
          ...(favoriteId ? { FavoriteId: favoriteId, favoriteId } : {}),
          ...(courseId ? { CourseId: courseId, courseId } : {}),
        },
        data: {
          deleteEntityId: targetId,
          favoriteId,
          courseId,
          id: targetId,
        },
      },
    },
    {
      url: `/Course/DeleteCourseFavorite/${targetId}`,
      config: {},
    },
  ];

  let lastError = null;

  for (const req of candidates) {
    try {
      const response = await Api_client.delete(req.url, req.config);
      return response.data;
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError;
};

export default function FavoriteList({
  favorites,
  isLoading,
  isError,
  onRemoved,
  onRefresh,
}) {
  const { t, locale  } = useLocale();
  const apiText = useApiText();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [imageStates, setImageStates] = useState({});
  const [favoriteToRemove, setFavoriteToRemove] = useState(null);
  const [removingKey, setRemovingKey] = useState(null);
  const [hiddenKeys, setHiddenKeys] = useState(new Set());

  const visibleFavorites = useMemo(
    () => Array.isArray(favorites)
      ? favorites.filter((favorite, index) => !hiddenKeys.has(getItemKey(favorite, index)))
      : [],
    [favorites, hiddenKeys],
  );

  const handleOpenModal = (item) => {
    setSelectedItem(item);
    setIsModalOpen(true);
  };

  const handleConfirmRemove = async () => {
    if (!favoriteToRemove) return;

    const key = getItemKey(favoriteToRemove);

    if (removingKey === key) return;

    setRemovingKey(key);

    try {
      await removeCourseFavorite(favoriteToRemove);

      setHiddenKeys((prev) => {
        const next = new Set(prev);
        next.add(key);
        return next;
      });

      onRemoved?.(favoriteToRemove);
      onRefresh?.();
      setFavoriteToRemove(null);
    } catch (err) {
      console.error("خطا در حذف دوره از علاقه‌مندی‌ها:", err);
    } finally {
      setRemovingKey(null);
    }
  };

  useEffect(() => {
    visibleFavorites.forEach((favorite, index) => {
      const currentId =
        favorite.courseId || favorite.favoriteId || index;

      const imageUrl =
        favorite.tumbImageAddress ||
        favorite.imageAddress ||
        favorite.course?.tumbImageAddress ||
        "/default-placeholder.png";

      if (imageStates[currentId]) return;

      setImageStates((prev) => ({
        ...prev,
        [currentId]: {
          isLoading: true,
          hasError: false,
          src: "",
        },
      }));

      const img = new window.Image();
      img.src = imageUrl;

      const timeoutId = setTimeout(() => {
        setImageStates((prev) => ({
          ...prev,
          [currentId]: {
            isLoading: false,
            hasError: true,
            src: defaultReactImg,
          },
        }));
      }, 1500);

      img.onload = () => {
        clearTimeout(timeoutId);

        setImageStates((prev) => ({
          ...prev,
          [currentId]: {
            isLoading: false,
            hasError: false,
            src: imageUrl,
          },
        }));
      };

      img.onerror = () => {
        clearTimeout(timeoutId);

        setImageStates((prev) => ({
          ...prev,
          [currentId]: {
            isLoading: false,
            hasError: true,
            src: defaultReactImg,
          },
        }));
      };
    });
  }, [visibleFavorites, imageStates]);

  if (isError) {
    return (
      <div
        className="py-10 text-center text-sm font-medium text-danger"
      >
        {t("خطا در دریافت اطلاعات. لطفا دوباره تلاش کنید.")}
      </div>
    );
  }

  return (
    <div
      className="flex flex-col gap-6 rounded-[24px] bg-bg-light p-4 pb-6 text-text-dark dark:bg-bg-field lg:p-6 lg:pb-8"
    >
       
      <div className="hidden h-[44px] items-center rounded-2xl bg-bg-field px-4 text-center text-sm font-medium text-text-muted dark:bg-bg-light lg:grid lg:grid-cols-[60px_1.5fr_1.5fr_1fr_1fr_100px_120px]">
        <span>#</span>
        <span className="text-start">{t("نام")}</span>
        <span>{t("مدرس")}</span>
        <span>{t("تاریخ برگزاری")}</span>
        <span>{t("تاریخ اتمام")}</span>
        <span>{t("سطح")}</span>
        <span></span>
      </div>

      <div className="flex flex-col gap-4 lg:gap-8">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, index) => (
            <div
              key={`skeleton-${index}`}
              className="flex flex-col gap-3 rounded-2xl bg-bg-main p-4 shadow-sm lg:grid lg:grid-cols-[60px_1.5fr_1.5fr_1fr_1fr_100px_120px] lg:items-center lg:gap-0 lg:bg-transparent lg:p-0 lg:text-center lg:shadow-none"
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

              <div className="flex items-center justify-between lg:block">
                <span className="text-xs font-normal text-text-muted lg:hidden">
                  {t("مدرس:")}
                </span>

                <Skeleton className="h-4 w-24 rounded-lg lg:mx-auto">
                  <div className="h-4 w-full rounded-lg bg-default-200" />
                </Skeleton>
              </div>

              <div className="flex items-center justify-between lg:block">
                <span className="text-xs font-normal text-text-muted lg:hidden">
                  {t("تاریخ برگزاری:")}
                </span>

                <Skeleton className="h-4 w-24 rounded-lg lg:mx-auto">
                  <div className="h-4 w-full rounded-lg bg-default-200" />
                </Skeleton>
              </div>

              <div className="flex items-center justify-between lg:block">
                <span className="text-xs font-normal text-text-muted lg:hidden">
                  {t("تاریخ اتمام:")}
                </span>

                <Skeleton className="h-4 w-24 rounded-lg lg:mx-auto">
                  <div className="h-4 w-full rounded-lg bg-default-200" />
                </Skeleton>
              </div>

              <div className="mt-2 flex items-center justify-between border-t border-border pt-3 lg:mt-0 lg:contents lg:border-none lg:pt-0">
                <div className="flex items-center justify-start lg:mx-auto lg:justify-center">
                  <Skeleton className="h-6 w-16 rounded-full">
                    <div className="h-6 w-full rounded-full bg-default-200" />
                  </Skeleton>
                </div>

                <div className="flex items-center justify-end gap-3 lg:justify-center">
                  <Skeleton className="h-[24px] w-[24px] rounded-full">
                    <div className="h-full w-full rounded-full bg-default-200" />
                  </Skeleton>

                  <Skeleton className="h-[20px] w-[20px] rounded-full">
                    <div className="h-full w-full rounded-full bg-default-200" />
                  </Skeleton>
                </div>
              </div>
            </div>
          ))
        ) : visibleFavorites.length === 0 ? (
          <div className="py-10 text-center text-sm text-text-muted">
            {t("هیچ دوره‌ای یافت نشد.")}
          </div>
        ) : (
          visibleFavorites.map((favorite, index) => {
            const currentId =
              favorite.courseId || favorite.favoriteId || index;

            const itemKey = getItemKey(favorite, index);

            const title =
              apiText(favorite.courseTitle || favorite.title || favorite.course?.title) ||
              t("نامشخص");

            const teacher =
              favorite.teacheName || favorite.teacherName || favorite.course?.teacherName ||
              t("نامشخص");

            const startTime =
              favorite.course?.startTime || favorite.startTime;

            const endTime =
              favorite.course?.endTime || favorite.endTime;

            const level =
              favorite.course?.levelName ||
              favorite.levelName ||
              "پیشرفته";

            const imgState = imageStates[currentId] || {
              isLoading: true,
              hasError: false,
              src: "",
            };

            return (
              <div
                key={itemKey}
                className="flex flex-col gap-3 rounded-2xl bg-bg-main p-4 shadow-sm lg:grid lg:grid-cols-[60px_1.5fr_1.5fr_1fr_1fr_100px_120px] lg:items-center lg:gap-0 lg:bg-transparent lg:p-0 lg:text-center lg:shadow-none"
              >
                 
                <div className="hidden lg:block">
                  <div
                    className={`mx-auto flex h-12 w-12 items-center justify-center overflow-hidden rounded-[14px] shadow-sm ${
                      imgState.hasError ? "bg-bg-field" : "bg-bg-field"
                    }`}
                  >
                    {imgState.isLoading ? (
                      <div className="h-full w-full animate-pulse rounded-[14px] bg-bg-field" />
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

                 
                <div className="flex min-w-0 items-center gap-3 lg:block lg:text-start">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-[14px] bg-bg-field shadow-sm lg:hidden">
                    {imgState.isLoading ? (
                      <div className="h-full w-full animate-pulse rounded-[14px] bg-bg-field" />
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

                 
                <div className="flex items-center justify-between text-sm font-bold text-text-dark lg:block lg:font-medium">
                  <span className="text-xs font-normal text-text-muted lg:hidden">
                    {t("مدرس:")}
                  </span>

                  <span>{teacher}</span>
                </div>

                 
                <div className="flex items-center justify-between text-sm font-medium text-text-dark lg:block">
                  <span className="text-xs font-normal text-text-muted lg:hidden">
                    {t("تاریخ برگزاری:")}
                  </span>

                  <span>
                    {startTime
                      ? new Date(startTime).toLocaleDateString(locale)
                      : t("ثبت نشده")}
                  </span>
                </div>

                 
                <div className="flex items-center justify-between text-sm font-medium text-text-dark lg:block">
                  <span className="text-xs font-normal text-text-muted lg:hidden">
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
                    <span className="rounded-full bg-badge-purple px-4 py-1.5 text-[11px] font-medium tracking-wide text-white">
                      {apiText(level)}
                    </span>
                  </div>

                  <div className="flex items-center justify-end gap-3 lg:justify-center">
                    <button
                      type="button"
                      aria-label={t("مشاهده")}
                      className="transition-opacity hover:opacity-70"
                      onClick={() => handleOpenModal(favorite)}
                    >
                      <img
                        src={viewIcon}
                        alt={t("مشاهده")}
                        className="h-[24px] w-[24px]"
                      />
                    </button>

                    <button
                      type="button"
                      disabled={removingKey === itemKey}
                      onClick={() => setFavoriteToRemove(favorite)}
                      aria-label={t("حذف از علاقه‌مندی‌ها")}
                      className="transition-opacity hover:opacity-70 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <img
                        src={cancelIcon}
                        alt={t("حذف")}
                        className="h-[20px] w-[20px]"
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

      <ConfirmModal
        isOpen={Boolean(favoriteToRemove)}
        onClose={() => !removingKey && setFavoriteToRemove(null)}
        onConfirm={handleConfirmRemove}
        title={t("حذف از علاقه‌مندی‌ها")}
        description={t(
          "آیا مطمئن هستید که می‌خواهید این دوره را از لیست علاقه‌مندی‌ها حذف کنید؟"
        )}
        itemName={
          favoriteToRemove?.courseTitle ||
          favoriteToRemove?.title ||
          favoriteToRemove?.course?.title ||
          ""
        }
        confirmText={t("بله، حذف شود")}
        cancelText={t("انصراف")}
        isLoading={Boolean(removingKey)}
        variant="danger"
      />
    </div>
  );
}
