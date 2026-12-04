import useLocale from "../../../../hooks/useLocale";
import { useNavigate } from "react-router-dom";
import Button from "../../../../common/Button";

const ReserveModal = ({ isOpen, onClose, courseTitle }) => {
  const { t } = useLocale();
  const navigate = useNavigate();
  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-opacity duration-300 ${
        isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
      }`}
    >
      <div onClick={onClose} className="absolute inset-0 bg-black/40"></div>

      <div
        className={`relative w-full max-w-115 max-h-full overflow-y-auto rounded-3xl sm:rounded-[32px]
        bg-bg-main backdrop-blur-3xl flex flex-col justify-center items-center
        gap-5 sm:gap-7 p-5 sm:p-7 origin-center transition-transform duration-300 ease-out ${
          isOpen ? "scale-100" : "scale-0"
        }`}
      >
        <h5 className="text-lg sm:text-[20px] font-bold text-primary text-center">
          {t("دوره به لیست رزروی های شما اضافه شد!")}
        </h5>

        <span className="text-sm sm:text-base font-medium text-text-dark text-center">
          {courseTitle}
        </span>

        <div className="flex w-full flex-col gap-4 text-start sm:flex-row sm:items-center">
          <div className="flex w-full min-w-0 flex-col items-start sm:w-auto">
            <div className="ms-1.5 h-5 w-px border-s border-dashed border-border sm:h-10"></div>
            <div className="flex items-center gap-2">
              <span aria-hidden="true" className="size-3 shrink-0 rounded-full border-2 border-border" />
              <span className="text-base font-bold text-text-dark">
                {t("رزرو من")}
              </span>
            </div>

            <div className="ms-1.5 h-5 w-px border-s border-dashed border-border sm:h-10"></div>
            <div className="flex items-center gap-2">
              <span aria-hidden="true" className="size-3 shrink-0 rounded-full border-2 border-border" />
              <span className="text-base font-bold text-text-dark">
                {t("دوره من")}
              </span>
            </div>
          </div>

          <span className="min-w-0 flex-1 text-sm font-medium text-text-muted sm:text-base">
            {t("بعد از تایید ادمین ، دوره مورد نظر به لیست")}
            <span className="text-text-dark"> {t("دوره من")}</span>{t(" شما اضافه خواهد شد")}
          </span>
        </div>

        <div className="flex w-full flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center sm:gap-4">
          <Button
            content={t("رزرو من")}
            color="bg-primary"
            customStyle="w-full sm:w-auto sm:px-16 text-lg sm:text-[20px]"
            onClick={() => {
              navigate("/dashboard/my-reserve");
            }}
          />

          <Button
            content={t("باشه")}
            color="bg-bg-dark"
            customStyle="w-full sm:w-auto sm:px-13 text-lg sm:text-[20px]"
            onClick={onClose}
          />
        </div>
      </div>
    </div>
  );
};

export default ReserveModal;
