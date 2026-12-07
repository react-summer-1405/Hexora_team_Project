
import { useState } from "react";
import useLocale, { useApiText } from "../../hooks/useLocale";
import { Link } from "react-router-dom";
import { Skeleton } from "@heroui/react";
import Api_client from "../../../core/interceptor/interceptor";

import arrowLeftIcon from "../../../assets/icons/dashboard/arrow-left-01.png";
import viewIcon from "../../../assets/icons/dashboard/view.png";
import cancelIcon from "../../../assets/icons/dashboard/cancel-01.png";

import DetailModal from "../../common/DetailModal/DetailModal";
import ConfirmModal from "../../common/ConfirmModal/ConfirmModal";
import defaultReactImg from "../../../assets/images/react.png";

const deleteCourseReserveItem = async (reserveId) => {
  const response = await Api_client.delete("/CourseReserve", {
    data: {
      deleteEntityId: reserveId,
      courseReserveId: reserveId,
      reserveId,
      id: reserveId,
    },
  });

  return response.data;
};

export default function MyReserves({
  reservations = [],
  isLoading = false,
  isError = false,
  onDeleteSuccess,
  showHeader = true,
}) {
  const { t } = useLocale();
  const apiText = useApiText();

  const [deletingId, setDeletingId] = useState(null);
  const [reserveToCancel, setReserveToCancel] = useState(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  const handleConfirmCancelReserve = async () => {
    if (!reserveToCancel) return;

    const targetId = reserveToCancel.reserveId || reserveToCancel.id;

    if (!targetId || deletingId === targetId) return;

    setDeletingId(targetId);

    try {
      await deleteCourseReserveItem(targetId);

      onDeleteSuccess?.(targetId);
      setReserveToCancel(null);
    } catch (error) {
      console.error("خطا در لغو رزرو دوره:", error);
    } finally {
      setDeletingId(null);
    }
  };

  const handleOpenModal = (item) => {
    setSelectedItem(item);
    setIsModalOpen(true);
  };

  return (
    <div className="w-full min-w-0 rounded-[24px] border bg-bg-light p-4 text-start lg:flex-[2] md:p-6">
      {showHeader && (
        <div className="mb-6 flex items-center justify-between gap-2">
          <h3 className="text-base font-bold text-text-muted">
            {t("رزرو من")}
          </h3>

        </div>
      )}

      <div className="mb-4 hidden items-center rounded-2xl bg-bg-main px-4 py-3 text-center text-xs font-medium text-text-muted lg:grid lg:grid-cols-[60px_1.5fr_1fr_1fr_80px]">
        <span>#</span>
        <span>{t("نام")}</span>
        <span>{t("مدرس")}</span>
        <span>{t("وضعیت")}</span>
        <span></span>
      </div>

      <div className="flex flex-col gap-4">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="flex min-w-0 flex-col gap-4 rounded-2xl bg-bg-main p-4 shadow-sm md:bg-bg-light lg:grid lg:grid-cols-[60px_1.5fr_1fr_1fr_80px] lg:items-center lg:gap-0 lg:border-none lg:p-0 lg:px-4 lg:text-center lg:shadow-none"
            >
              <div className="flex min-w-0 items-center gap-3 lg:contents">
                <Skeleton className="flex h-14 w-14 shrink-0 rounded-[14px] lg:mx-auto lg:h-12 lg:w-12">
                  <div className="h-full w-full rounded-[14px] bg-default-200"></div>
                </Skeleton>

                <div className="flex min-w-0 flex-col gap-2 lg:contents">
                  <Skeleton className="h-4 w-3/4 rounded-lg lg:mx-auto">
                    <div className="h-4 w-full rounded-lg bg-default-200"></div>
                  </Skeleton>

                  <Skeleton className="h-3 w-1/2 rounded-lg lg:hidden">
                    <div className="h-3 w-full rounded-lg bg-default-200"></div>
                  </Skeleton>
                </div>
              </div>

              <Skeleton className="hidden h-4 w-3/4 rounded-lg lg:mx-auto lg:block">
                <div className="h-4 w-full rounded-lg bg-default-200"></div>
              </Skeleton>

              <div className="flex items-center justify-between gap-3 border-t border-bg-main pt-3 lg:contents lg:border-none lg:pt-0">
                <div className="flex items-center justify-center lg:mx-auto">
                  <Skeleton className="h-6 w-16 rounded-full">
                    <div className="h-6 w-full rounded-full bg-default-200"></div>
                  </Skeleton>
                </div>

                <div className="flex items-center justify-end gap-3 lg:justify-center">
                  <Skeleton className="h-[24px] w-[24px] rounded-full">
                    <div className="h-full w-full rounded-full bg-default-200"></div>
                  </Skeleton>

                  <Skeleton className="h-[20px] w-[20px] rounded-full">
                    <div className="h-full w-full rounded-full bg-default-200"></div>
                  </Skeleton>
                </div>
              </div>
            </div>
          ))
        ) : isError ? (
          <div className="py-4 text-center text-sm font-medium text-danger">
            {t("خطا در دریافت اطلاعات.")}
          </div>
        ) : reservations.length === 0 ? (
          <div className="py-4 text-center text-sm text-text-muted">
            {t("رزروی برای نمایش وجود ندارد.")}
          </div>
        ) : (
          reservations.map((reserve, index) => {
            const currentId = reserve.id || reserve.reserveId;
            const targetId = reserve.reserveId || reserve.id;

            const isAccepted = Boolean(reserve.accept);
            const isDeleting = deletingId === targetId;

            return (
              <div
                key={currentId || index}
                className="flex min-w-0 flex-col gap-4 rounded-2xl border border-bg-main bg-bg-main p-4 shadow-sm md:bg-bg-light lg:grid lg:grid-cols-[60px_1.5fr_1fr_1fr_80px] lg:items-center lg:gap-0 lg:border-none lg:p-0 lg:px-4 lg:text-center lg:shadow-none"
              >
                <div className="flex min-w-0 items-center gap-3 lg:contents">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[14px] bg-gray-100 shadow-sm lg:mx-auto lg:h-12 lg:w-12">
                    <img
                      src={reserve.image || defaultReactImg}
                      alt={apiText(reserve.courseName) || t("دوره")}
                      onError={(event) => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.src = defaultReactImg;
                      }}
                      className="h-full w-full rounded-[14px] object-cover"
                    />
                  </div>

                  <div className="flex min-w-0 flex-col gap-1 lg:contents">
                    <span className="truncate text-sm font-bold text-text-dark">
                      {apiText(reserve.courseName) || t("بدون عنوان")}
                    </span>

                    <span className="text-xs font-medium text-text-muted lg:hidden">
                      {reserve.teacher || t("نامشخص")}
                    </span>
                  </div>
                </div>

                <span className="hidden text-sm font-medium text-text-muted lg:block">
                  {reserve.teacher || t("نامشخص")}
                </span>

                <div className="flex items-center justify-between gap-3 border-t border-border pt-3 lg:contents lg:border-none lg:pt-0">
                  <div className="flex items-center justify-center lg:mx-auto">
                    <span
                      className={`rounded-full px-4 py-1.5 text-[11px] font-medium tracking-wide text-text-light ${
                        isAccepted ? "bg-emerald-500" : "bg-red-500"
                      }`}
                    >
                      {isAccepted
                        ? t("تایید شده")
                        : t("تایید نشده")}
                    </span>
                  </div>

                  <div className="flex items-center justify-end gap-3 lg:justify-center">
                    <button
                      type="button"
                      className="transition-opacity hover:opacity-75"
                      aria-label={t("مشاهده دوره")}
                      onClick={() => handleOpenModal(reserve)}
                    >
                      <img
                        src={viewIcon}
                        alt={t("مشاهده")}
                        className="h-[24px] w-[24px]"
                      />
                    </button>

                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() => setReserveToCancel(reserve)}
                      className="transition-opacity hover:opacity-75 disabled:opacity-40"
                      aria-label={t("لغو رزرو")}
                    >
                      <img
                        src={cancelIcon}
                        alt={t("لغو رزرو")}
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
        isOpen={Boolean(reserveToCancel)}
        onClose={() => !deletingId && setReserveToCancel(null)}
        onConfirm={handleConfirmCancelReserve}
        title={t("لغو رزرو دوره")}
        description={t("آیا مطمئن هستید که می‌خواهید رزرو این دوره را لغو کنید؟")}
        itemName={reserveToCancel?.courseName || ""}
        confirmText={t("بله، لغو شود")}
        cancelText={t("انصراف")}
        isLoading={Boolean(deletingId)}
        variant="danger"
      />
    </div>
  );
}
