import useLocale, { useApiText } from "../../hooks/useLocale";
import { useState, useEffect, useRef } from "react";
import gsap from "gsap";
import { X } from "react-feather";
import blackLike from "../../../assets/icons/details/blackLike.svg";
import whiteLike from "../../../assets/icons/details/whiteLike.svg";
import blackDislike from "../../../assets/icons/details/blackDislike.svg";
import whiteDislike from "../../../assets/icons/details/whiteDislike.svg";
import CommentForm from "../../courseDetailPage/components/commentSection/components/CommentForm";
import cancel from "../../../assets/icons/cancel-01.svg";
import pen from "../../../assets/icons/pen.svg";
import Modal from "../../../pages/mySchedule/modals/Modal";
import Button from "../../common/Button";

export default function CommentsModal({
  isOpen,
  onClose,
  courseComments = [],
  blogComments = [],
  courseActions,
  onReaction,
  isReacting,
}) {
  const { t, formatDate, formatNumber } = useLocale();
  const apiText = useApiText();
  const [activeTab, setActiveTab] = useState("courses");
  const [activeEditId, setActiveEditId] = useState(null);
  const [isOpenSticker, setIsOpenSticker] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const backdropRef = useRef(null);
  const panelRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    setIsClosing(false);

    const ctx = gsap.context(() => {
      gsap.fromTo(
        backdropRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.22, ease: "power2.out" },
      );

      gsap.fromTo(
        panelRef.current,
        { opacity: 0, y: 18, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.28, ease: "power3.out" },
      );
    });

    return () => ctx.revert();
  }, [isOpen]);

  const handleAnimatedClose = () => {
    if (isClosing) return;
    setIsClosing(true);
    setActiveEditId(null);
    setIsOpenSticker(false);

    const tl = gsap.timeline({
      onComplete: () => {
        setIsClosing(false);
        onClose();
      },
    });

    tl.to(panelRef.current, {
      opacity: 0,
      y: 12,
      scale: 0.96,
      duration: 0.18,
      ease: "power2.in",
    }).to(
      backdropRef.current,
      { opacity: 0, duration: 0.18, ease: "power2.in" },
      "<",
    );
  };

  const handleChangeTab = (tab) => {
    setActiveTab(tab);
    setActiveEditId(null);
    setIsOpenSticker(false);
  };

  const handleStartEdit = (comment) => {
    setActiveEditId(activeEditId === comment.id ? null : comment.id);
    setIsOpenSticker(false);
  };

  const handleSendEdit = (comment, values) => {
    courseActions.editComment.mutate(
      {
        commentId: comment.id,
        title: values.title,
        describe: values.describe,
        courseId: comment.targetId,
      },
      {
        onSuccess: () => {
          setActiveEditId(null);
          setIsOpenSticker(false);
        },
      },
    );
  };

  const handleDelete = (comment) => setDeleteTarget(comment);

  const handleConfirmDelete = () => {
    courseActions.deleteComment.mutate(deleteTarget.id, {
      onSuccess: () => setDeleteTarget(null),
    });
  };

  if (!isOpen && !isClosing) return null;

  const isCourseTab = activeTab === "courses";
  const listToRender = isCourseTab ? courseComments : blogComments;

  return (
    <div
      ref={backdropRef}
      onClick={handleAnimatedClose}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-2 backdrop-blur-sm sm:p-4"
    >
      <div
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90dvh] w-full max-w-[850px] flex-col rounded-3xl bg-bg-light p-4 shadow-2xl sm:rounded-[32px] sm:p-6 md:p-8"
      >
        <div className="mb-4 flex shrink-0 flex-wrap items-center justify-between gap-3 sm:mb-8 sm:gap-4">
          <h2 className="order-1 text-lg font-bold text-text-dark sm:text-2xl">
            {t("نظرات شما")}
          </h2>

          <div className="order-3 flex h-10 w-full items-center overflow-hidden rounded-full bg-gray-100 sm:order-2 sm:h-12 sm:w-auto">
            <button
              type="button"
              onClick={() => handleChangeTab("courses")}
              className={`flex h-full cursor-pointer flex-1 items-center justify-center px-3 text-xs font-bold transition-all sm:flex-none sm:px-6 sm:text-sm ${
                isCourseTab
                  ? "rounded-full bg-blue-500 text-white"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {t("دوره‌ها ({count})", {
                count: formatNumber(courseComments.length),
              })}
            </button>
            <button
              type="button"
              onClick={() => handleChangeTab("blogs")}
              className={`flex h-full cursor-pointer flex-1 items-center justify-center px-3 text-xs font-bold transition-all sm:flex-none sm:px-6 sm:text-sm ${
                !isCourseTab
                  ? "rounded-full bg-blue-500 text-white"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {t("بلاگ‌ها ({count})", {
                count: formatNumber(blogComments.length),
              })}
            </button>
          </div>

          <Button
            type="button"
            onClick={handleAnimatedClose}
            color="bg-bg-main"
            textColor="text-danger"
            textSize="text-sm"
            customStyle="order-2 sm:order-3 border border-danger font-bold px-3 py-1.5 sm:px-5 sm:py-2"
            content={
              <>
                {t("بستن")}
                <X size={20} />
              </>
            }
          />
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto ps-1 sm:ps-2">
          {listToRender.length === 0 ? (
            <div className="py-12 text-center text-sm text-text-muted">
              {t("نظری در این بخش ثبت نشده است.")}
            </div>
          ) : (
            <div className="flex flex-col gap-8">
              {listToRender.map((comment, idx) => (
                <div
                  key={comment.id || idx}
                  className={`relative flex flex-col gap-4 ${
                    idx % 2 === 0
                      ? "border-s-[3px] border-blue-500 ps-2"
                      : "ps-3"
                  }`}
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        src={comment.avatar}
                        alt={t(comment.author)}
                        className="h-10 w-10 shrink-0 rounded-full object-cover shadow-sm sm:h-12 sm:w-12"
                      />
                      <div className="flex min-w-0 flex-col text-start">
                        <span className="truncate text-sm font-bold text-gray-800">
                          {t(comment.author)}
                        </span>
                        <span className="text-[10px] font-medium text-text-dark">
                          {formatDate(comment.date)}
                        </span>
                      </div>
                    </div>

                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <span className="max-w-full truncate rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-medium text-blue-700 sm:px-3 sm:text-xs">
                        {apiText(comment.targetTitle)}
                      </span>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium sm:px-3 sm:text-xs ${
                            comment.accepted
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-amber-100 text-amber-700"
                          }`}
                        >
                          {comment.accepted
                            ? t("تایید شده")
                            : t("در انتظار تایید")}
                        </span>
                     
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 text-start">
                    <h4 className="break-words text-base font-bold text-text-dark">
                      {apiText(comment.title)}
                    </h4>
                    <p className="break-words text-start text-sm font-medium leading-7 text-text-dark sm:text-justify">
                      {apiText(comment.content)}
                    </p>
                  </div>

                  <div className="flex  w-full flex-wrap items-center justify-between gap-3 text-text-dark sm:gap-4">
                    <div className="flex flex-row items-center gap-4">
                      <div className="flex flex-row items-center gap-2">
                        <Button
                          circle
                          color={
                            comment.currentUserIsLike
                              ? "bg-primary"
                              : "bg-bg-main"
                          }
                          icon={
                            comment.currentUserIsLike ? whiteLike : blackLike
                          }
                          customStyle="w-8 h-8"
                          disabled={isReacting}
                          onClick={() => onReaction(comment, "like")}
                        />
                        {isCourseTab && (
                          <span className="text-base font-medium text-text-dark">
                            {formatNumber(comment.likeCount)}
                          </span>
                        )}
                      </div>

                      {isCourseTab && (
                        <div className="flex flex-row items-center gap-2">
                          <Button
                            circle
                            color={
                              comment.currentUserIsDissLike
                                ? "bg-primary"
                                : "bg-bg-main"
                            }
                            icon={
                              comment.currentUserIsDissLike
                                ? whiteDislike
                                : blackDislike
                            }
                            customStyle="w-8 h-8"
                            disabled={isReacting}
                            onClick={() => onReaction(comment, "dislike")}
                          />
                          <span className="text-base font-medium text-text-dark">
                            {formatNumber(comment.disslikeCount)}
                          </span>
                        </div>
                      )}
                    </div>

                    {isCourseTab && (
                      <div className="flex flex-row items-center gap-2">
                        <Button
                          circle
                          icon={pen}
                          iconSize="dark:invert-0"
                          customStyle="border border-primary p-1 shrink-0"
                          color="bg-bg-main"
                          onClick={() => handleStartEdit(comment)}
                        />

                        <Button
                          circle
                          icon={cancel}
                          iconSize="dark:invert-0"
                          customStyle="border border-danger p-1 shrink-0"
                          color="bg-bg-main"
                          disabled={courseActions.deleteComment.isPending}
                          onClick={() => handleDelete(comment)}
                        />
                      </div>
                    )}
                  </div>

                  {isCourseTab && activeEditId === comment.id && (
                    <CommentForm
                      initialValues={{
                        title: comment.title,
                        describe: comment.content,
                      }}
                      onSubmit={(values) => handleSendEdit(comment, values)}
                      isPending={courseActions.editComment.isPending}
                      isOpenSticker={isOpenSticker}
                      toggle={setIsOpenSticker}
                    />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div onClick={(e) => e.stopPropagation()}>
        <Modal
          isOpen={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          title={t("حذف نظر")}
          size="md"
          footer={
            <>
              <Button
                type="button"
                content={t("بله، حذف شود")}
                color="bg-red-500"
                textColor="text-white"
                textSize="text-sm"
                customStyle="font-bold disabled:opacity-50"
                disabled={courseActions.deleteComment.isPending}
                onClick={handleConfirmDelete}
              />
              <Button
                type="button"
                content={t("انصراف")}
                color="bg-bg-main"
                textColor="text-text-dark"
                textSize="text-sm"
                customStyle="font-bold border border-border"
                onClick={() => setDeleteTarget(null)}
              />
            </>
          }
        >
          <p className="text-sm font-medium text-text-dark">
            {t("آیا از حذف این نظر مطمئن هستید؟ این کار قابل بازگشت نیست.")}
          </p>
        </Modal>
      </div>
    </div>
  );
}
