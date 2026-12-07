import { useState } from "react";
import toast from "react-hot-toast";
import { changeLanguage } from "../../core/i18n/i18n";
import useLocale from "../hooks/useLocale";
import "./LanguageSwitch.css";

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
      aria-label={t(targetLanguage === "en" ? "تغییر زبان به انگلیسی" : "تغییر زبان به فارسی")}
      aria-busy={isChanging}
      aria-disabled={isChanging}
      className="language-switch"
      data-target-language={targetLanguage}
      onClick={handleLanguageChange}
    >
      <span aria-hidden="true" className="language-switch__labels">
        <span className="language-switch__label" lang="en" dir="ltr">EN</span>
        <span className="language-switch__label" lang="fa" dir="rtl">فا</span>
      </span>
    </button>
  );
};

export default LanguageSwitch;
