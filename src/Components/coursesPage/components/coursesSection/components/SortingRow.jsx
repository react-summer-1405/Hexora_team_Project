import { createPortal } from "react-dom";
import useLocale from "../../../../hooks/useLocale";
import Button from "../../../../common/Button";
import { useNavigate } from "react-router-dom";
const SortingRow = ({
  sortingButtons,
  selected,
  sortingHandler,
  toggle,
  isOpenModal,
  isPending,
}) => {
  const { t } = useLocale();

  const navigate  = useNavigate();
  return (
    <>
      <div className="sort hidden lg:flex lg:flex-row lg:items-center w-[94%] lg:justify-between  lg:gap-4">
        <div className="flex justify-center items-center gap-3">
          <h6 className="text-[20px] font-bold">{t("ترتیب")}</h6>
          <div className="flex flex-wrap gap-2">
            {sortingButtons.map((s) => (
              <button
                onClick={() => {
                  sortingHandler(s);
                }}
                disabled={isPending}
                key={s.name}
                className={`sort-btn rounded-[34px] border ${selected === s.name ? "border-danger text-danger bg-[url(../../assets/icons/cancel-01.svg)] bg-no-repeat bg-[90%] ltr:bg-[10%] bg-5 ps-9" : "border-border-black text-text-dark"}  ${isPending ? "opacity-50" : "opacity-100"} transition-[border-color,text-color,scale] duration-400 cursor-pointer text-lg  font-medium py-1.5 px-4 active:scale-85`}
              >
                {t(s.name)}
              </button>
            ))}
          </div>
        </div>
        <Button
          content={t("مقایسه دوره")}
          onClick={() => navigate("/compare")}
          color="bg-primary"
          textSize="font-bold"
          customStyle="px-10 py-2"
        />
      </div>

      <div
        onClick={toggle}
        className={`fixed inset-0 z-40 bg-black/50 transition-opacity duration-300 lg:hidden ${
          isOpenModal
            ? "visible opacity-100"
            : "invisible opacity-0 pointer-events-none"
        }`}
      ></div>

      {createPortal(
        <div
          className={`fixed w-screen bottom-0 left-0 z-50
      rounded-t-[32px] flex flex-col items-start
      justify-start gap-6 p-6 shadow-2xl border bg-bg-main
      transition-all duration-300 ease-in
      ${
        isOpenModal
          ? "visible opacity-100 translate-y-0"
          : "invisible opacity-0 translate-y-full"
      }`}
        >
          <div className="flex flex-row justify-between w-full">
            <h6 className="text-[24px] text-text-dark font-bold">
              {t("ترتیب")}
            </h6>

            <button
              className="rounded-[34px] border border-danger text-danger
          bg-[url(../../assets/icons/cancel-01.svg)]
          bg-no-repeat bg-[90%] bg-5 ps-9
          transition-[border-color,text-color,scale]
          duration-200 cursor-pointer text-lg font-medium
          py-1.5 px-4 active:scale-85"
              onClick={toggle}
            >
              {t("بستن")}
            </button>
          </div>

          <div className="flex flex-wrap gap-4">
            {sortingButtons.map((s) => (
              <button
                onClick={() => sortingHandler(s)}
                key={s.name}
                className={`rounded-[34px] border ${
                  selected === s.name
                    ? "border-danger text-danger bg-[url(../../assets/icons/cancel-01.svg)] bg-no-repeat bg-[90%] ltr:bg-[10%] bg-5 ps-9"
                    : "border-border-black text-text-dark"
                } transition-[border-color,text-color,scale] duration-400
            cursor-pointer text-lg font-medium py-1.5 px-4 active:scale-85`}
              >
                {t(s.name)}
              </button>
            ))}
          </div>
        </div>,
        document.body,
      )}
    </>
  );
};

export default SortingRow;
