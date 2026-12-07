
import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import useLocale from "../../hooks/useLocale";
import Button from "../../common/Button";

export default function LogoutModal({ isOpen, onClose, onConfirm }) {
  const { t } = useLocale();

  const modalRef = useRef(null);
  const contentRef = useRef(null);

  useGSAP(
    () => {
      if (!isOpen) return;

      const timeline = gsap.timeline();

      timeline.fromTo(
        modalRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.25, ease: "power2.out" }
      );

      timeline.fromTo(
        contentRef.current,
        {
          opacity: 0,
          y: 35,
          scale: 0.9,
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.4,
          ease: "back.out(1.5)",
        },
        "-=0.1"
      );
    },
    {
      dependencies: [isOpen],
      revertOnUpdate: true,
    }
  );

  if (!isOpen) return null;

  return (
    <div
      ref={modalRef}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm opacity-0"
    >
      <div
        ref={contentRef}
        className="w-full max-w-md rounded-[24px] border border-border bg-bg-light p-6 text-text-dark shadow-2xl  md:p-8"
      >
        <h3 className="mb-2 font-bold text-text-dark dark:text-text-light">
          {t("خروج از حساب کاربری")}
        </h3>

        <p className="mb-8 text-justify text-sm font-medium text-text-muted">
          {t(
            "آیا از خروج از حساب کاربری خود مطمئن هستید؟ برای ورود مجدد نیاز به اطلاعات کاربری خواهید داشت."
          )}
        </p>

<div className="flex items-center gap-3 mt-4">
  <Button
    type="button"
    content={t("انصراف")}
    onClick={onClose}
    color="bg-bg-main"
    textColor="text-text-dark dark:text-text-light"
    textSize="text-sm"
    customStyle="flex-1 w-full rounded-xl py-3 hover:bg-bg-field "
  />

  <Button
    type="button"
    content={t("بله، خارج می‌شوم")}
    onClick={onConfirm}
    color="bg-danger"
    textColor="text-white"
    textSize="text-sm"
    customStyle="flex-1 w-full rounded-xl py-3 hover:opacity-90"
  />
</div>
      </div>
    </div>
  );
}