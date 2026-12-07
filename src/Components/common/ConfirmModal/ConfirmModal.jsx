import useLocale, { useApiText } from "../../hooks/useLocale";
import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";

export default function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title = "تایید عملیات",
  description = "آیا از انجام این عملیات مطمئن هستید؟",
  itemName = "",
  confirmText = "تایید و حذف",
  cancelText = "انصراف",
  isLoading = false,
  variant = "danger",
}) {
  const { t } = useLocale();
  const apiText = useApiText();
  const [isClosing, setIsClosing] = useState(false);
  const backdropRef = useRef(null);
  const panelRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    setIsClosing(false);

    const ctx = gsap.context(() => {
      gsap.fromTo(
        backdropRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.2, ease: "power2.out" },
      );

      gsap.fromTo(
        panelRef.current,
        { opacity: 0, y: 16, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.25, ease: "power3.out" },
      );
    });

    return () => ctx.revert();
  }, [isOpen]);

  const handleClose = () => {
    if (isLoading || isClosing) return;
    setIsClosing(true);

    const tl = gsap.timeline({
      onComplete: () => {
        setIsClosing(false);
        onClose?.();
      },
    });

    tl.to(panelRef.current, {
      opacity: 0,
      y: 10,
      scale: 0.96,
      duration: 0.16,
      ease: "power2.in",
    }).to(
      backdropRef.current,
      {
        opacity: 0,
        duration: 0.16,
        ease: "power2.in",
      },
      "<",
    );
  };

  if (!isOpen && !isClosing) return null;

  const confirmBtnClass =
    variant === "primary"
      ? "bg-primary hover:bg-primary-hover text-white"
      : "bg-red-500 hover:bg-red-600 text-white";

  return (
    <div
      ref={backdropRef}
      onClick={handleClose}
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      
    >
      <div
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
        className="flex w-full max-w-md flex-col gap-5 rounded-[28px] bg-bg-light p-6 text-start shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-lg font-bold text-text-dark">{t(title)}</h3>
          <button
            type="button"
            onClick={handleClose}
            disabled={isLoading}
            aria-label={t("بستن مودال")}
            className="flex h-8 w-8 items-center justify-center rounded-full text-text-muted transition-colors hover:bg-gray-100 hover:text-text-dark disabled:opacity-40"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <div className="flex flex-col gap-2 text-sm leading-7 text-text-muted">
          <p>{t(description)}</p>
          {itemName && (
            <span className="rounded-xl bg-bg-main px-3 py-2 text-xs font-bold text-text-dark">
              {apiText(itemName)}
            </span>
          )}
        </div>

        <div className="mt-1 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={handleClose}
            disabled={isLoading}
            className="rounded-full border border-border px-5 py-2 text-xs font-bold text-text-dark transition-colors hover:bg-gray-100 disabled:opacity-40"
          >
            {t(cancelText)}
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={`rounded-full px-5 py-2 text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${confirmBtnClass}`}
          >
            {isLoading ? t("در حال انجام...") : t(confirmText)}
          </button>
        </div>
      </div>
    </div>
  );
}
