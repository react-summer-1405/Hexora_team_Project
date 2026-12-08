
import Button from "../../../../common/Button";
import useLocale from "../../../../hooks/useLocale";

const DeleteCommentModal = ({ isOpen, onClose, onConfirm, isPending }) => {
  const { t } = useLocale();

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-opacity duration-300 ${
        isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
      }`}
    >
      {/* Background */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/40"
      />

      {/* Modal */}
      <div
        className={`relative w-full max-w-115 rounded-3xl sm:rounded-[32px]
        bg-bg-main flex flex-col justify-center items-center
        gap-6 p-6 sm:p-8 origin-center transition-transform duration-300 ease-out ${
          isOpen ? "scale-100" : "scale-0"
        }`}
      >
        <h5 className="text-lg sm:text-xl font-bold text-danger text-center">
          {t("حذف نظر")}
        </h5>

        <p className="text-sm sm:text-base font-medium text-text-dark text-center">
          {t("آیا از حذف این نظر اطمینان دارید؟")}
        </p>

        <div className="flex w-full flex-col sm:flex-row gap-3">
          <Button
            content={t("بله، حذف کن")}
            color="bg-danger"
            customStyle="w-full"
            disabled={isPending}
            onClick={onConfirm}
          />

          <Button
            content={t("خیر")}
            color="bg-bg-dark"
            customStyle="w-full"
            disabled={isPending}
            onClick={onClose}
          />
        </div>
      </div>
    </div>
  );
};

export default DeleteCommentModal;
