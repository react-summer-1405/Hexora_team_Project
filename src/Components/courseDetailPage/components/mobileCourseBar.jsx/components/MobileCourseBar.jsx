import useLocale from "../../../../hooks/useLocale";
import Button from "../../../../common/Button";
import book from "../../../../../assets/icons/details/book.svg";

const MobileCourseBar = ({ cost, isCourseReseve, toggleReserve }) => {
  const { t, formatNumber } = useLocale();
  return (
    <div className="mobile-course-bar fixed bottom-0 left-0 z-50 flex w-full items-center justify-between gap-2 border-t border-border bg-bg-main p-3 sm:gap-4 sm:p-4 shadow-lg md:hidden">
      <Button
        content={isCourseReseve ? t("رزرو شده") : t("رزرو دوره")}
        color="bg-primary"
        icon={book}
        customStyle="min-w-0 flex-1 justify-center px-3 text-sm"
        onClick={toggleReserve}
      />

      <div className="flex min-w-0 flex-wrap items-center justify-end gap-1">
        <span className="wrap-anywhere text-base font-bold sm:text-xl">{formatNumber(cost)}</span>
        <span className="text-xs">{t("تومان")}</span>
      </div>
    </div>
  );
};

export default MobileCourseBar;
