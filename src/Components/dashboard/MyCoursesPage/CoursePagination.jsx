import useLocale from "../../hooks/useLocale";
import arrowLeftIcon from "../../../assets/images/dashboard/arrow-left.png";

export default function CoursePagination({
  currentPage,
  setCurrentPage,
  totalCount = 0,
  itemsPerPage = 7,
}) {
  const { t, formatNumber } = useLocale();
  const totalPages = Math.max(1, Math.ceil(totalCount / itemsPerPage));
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div role="navigation" aria-label={t("صفحه‌بندی")} className="mt-8 flex max-w-full flex-wrap items-center justify-center gap-1 pb-6 sm:gap-2">
      <button
        onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
        disabled={currentPage === 1}
        className="flex size-8 shrink-0 items-center sm:size-10 justify-center rounded-xl text-text-muted transition-colors hover:bg-bg-field hover:text-text-dark disabled:opacity-50"
      >
        <img src={arrowLeftIcon} alt={t("قبلی")} className="h-5 w-5 rtl:-scale-x-100" />
      </button>

      <div className="flex max-w-full flex-wrap items-center justify-center gap-1 rounded-2xl bg-bg-light px-1 py-1 sm:px-2 dark:bg-bg-field">
        {pages.map((page) => (
          <button
            key={page}
            onClick={() => setCurrentPage(page)}
            className={`flex size-8 shrink-0 items-center sm:size-10 justify-center rounded-xl text-sm font-bold transition-colors ${
              currentPage === page
                ? "bg-primary text-text-light shadow-sm"
                : "text-text-muted hover:bg-border"
            }`}
          >
            {formatNumber(page)}
          </button>
        ))}
      </div>

      <button
        onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
        disabled={currentPage === totalPages}
        className="flex size-8 shrink-0 items-center sm:size-10 justify-center rounded-xl transition-colors hover:bg-gray-100 disabled:opacity-50"
      >
        <img src={arrowLeftIcon} alt={t("بعدی")} className="h-5 w-5 ltr:rotate-180" />
      </button>
    </div>
  );
}
