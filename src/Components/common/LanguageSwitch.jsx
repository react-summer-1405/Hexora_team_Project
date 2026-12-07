
import { useState } from "react";
import toast from "react-hot-toast";
import { changeLanguage } from "../../core/i18n/i18n";
import useLocale from "../hooks/useLocale";

const LanguageSwitch = () => {
  const { language, t } = useLocale();
  const [isChanging, setIsChanging] = useState(false);

  const targetLanguage = language === "fa" ? "en" : "fa";

  const handleLanguageChange = async () => {
    if (isChanging) return;

    setIsChanging(true);

    try {
      await changeLanguage(targetLanguage);
    } catch {
      toast.error(t("تغییر زبان انجام نشد. دوباره امتحان کنید."));
    } finally {
      setIsChanging(false);
    }
  };

  return (
    <button
      type="button"
      aria-label={t(
        targetLanguage === "en"
          ? "تغییر زبان به انگلیسی"
          : "تغییر زبان به فارسی"
      )}
      aria-busy={isChanging}
      disabled={isChanging}
      onClick={handleLanguageChange}
      className={`
        group relative grid h-10 w-10 shrink-0 place-items-center
        rounded-full border border-border
        bg-bg-field text-text-dark
        transition-all duration-200 ease-in-out
        hover:border-primary hover:shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-primary)_16%,transparent)]
        active:scale-90
        disabled:cursor-progress
        focus-visible:outline-2 focus-visible:outline-offset-3
        focus-visible:outline-primary
        
        motion-reduce:transition-none motion-reduce:active:scale-100
      `}
    >
      {/* حلقه چرخان */}
      <span
        aria-hidden="true"
        className={`
          pointer-events-none absolute -inset-px rounded-full
          border-[1.5px] border-transparent border-t-primary
          border-r-primary/45
          transition-transform duration-[420ms]
          ease-[cubic-bezier(0.2,0.75,0.25,1)]
          motion-reduce:transition-none
          ${targetLanguage === "fa" ? "rotate-[146deg]" : "-rotate-[34deg]"}
        `}
      />

      {/* متن زبان‌ها */}
      <span
        aria-hidden="true"
        className="absolute inset-[3px] grid place-items-center overflow-hidden rounded-full"
      >
        <span
          lang="en"
          dir="ltr"
          className={`
            col-start-1 row-start-1 text-xs font-extrabold tracking-wider
            transition-all duration-300
            ${targetLanguage === "en"
              ? "translate-y-0 scale-100 opacity-100"
              : "translate-y-3 scale-[0.84] opacity-0"}
            motion-reduce:transition-none
          `}
        >
          EN
        </span>

        <span
          lang="fa"
          dir="rtl"
          className={`
            col-start-1 row-start-1 font-[Dana] text-sm font-bold
            transition-all duration-300
            ${targetLanguage === "fa"
              ? "translate-y-0 scale-100 opacity-100"
              : "-translate-y-3 scale-[0.84] opacity-0"}
            motion-reduce:transition-none
          `}
        >
          فا
        </span>
      </span>
    </button>
  );
};

export default LanguageSwitch;