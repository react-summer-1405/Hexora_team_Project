import useLocale from "../../../../../../hooks/useLocale";

const BottomCard = ({ title, teacherName, price }) => {
  const { t, formatNumber } = useLocale();

  return (
    <div className="flex flex-col items-start justify-between gap-2 mt-3">
      <h4 className="w-full truncate text-start text-lg font-bold ">
        {title}
      </h4>{" "}
      <div className="flex w-full flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
        <span dir="auto" className="text-[14px] font-medium text-text-muted">
          {teacherName}
        </span>
        <span className="max-w-full">
          <span className="text-[16px] font-bold text-text-dark">
            {formatNumber(price)}
          </span>{" "}
          <span className="text-[14px] font-medium text-text-muted px-1">
            {t("تومان")}
          </span>
        </span>
      </div>
    </div>
  );
};

export default BottomCard;
