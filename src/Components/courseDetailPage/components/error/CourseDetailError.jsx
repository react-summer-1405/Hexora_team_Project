import useLocale from "../../../hooks/useLocale";
import { useNavigate } from "react-router-dom";
import warningIcon from "../../../../assets/icons/Triangle_Warning.svg"

const CourseDetailError = ({ error, refetch, isFetching }) => {
  const { t, apiMessage } = useLocale();
  const navigate = useNavigate();

  const isNotFound = error?.response?.status === 404;

  const title = isNotFound
    ? t("این دوره پیدا نشد")
    : t("دریافت اطلاعات دوره با مشکل مواجه شد");

  const description = isNotFound
    ? t("ممکنه دوره حذف شده باشه یا آدرس اشتباه باشه.")
    : apiMessage(error?.response?.data?.message, "لطفاً اتصال اینترنت خود را بررسی کنید.");

  return (
    <div className="w-full py-8 px-6">
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-2xl border border-red-100 bg-red-50 p-8 text-center shadow-sm">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-500">
          <img src={warningIcon} alt="" className="w-8 h-8" />
        </div>

        <h3 className="text-lg font-bold text-gray-800">{title}</h3>
        <p className="text-sm text-gray-500">{description}</p>

        <div className="mt-2 flex flex-row flex-wrap items-center justify-center gap-3">
          {!isNotFound && (
            <button
              onClick={() => refetch()}
              disabled={isFetching}
              className="cursor-pointer rounded-full bg-red-500 px-6 py-2 text-sm font-medium text-white transition hover:bg-red-600 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isFetching ? t("در حال تلاش...") : t("تلاش دوباره")}
            </button>
          )}

          <button
            onClick={() => navigate("/courses")}
            className="cursor-pointer rounded-full border border-red-200 bg-white px-6 py-2 text-sm font-medium text-red-500 transition hover:bg-red-100 active:scale-95"
          >
            {t("بازگشت به دوره‌ها")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CourseDetailError;