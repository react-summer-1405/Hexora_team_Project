import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { translateMessage } from "../../core/i18n/i18n";
import { formatDate, formatNumber } from "./formatters";

const useLocale = () => {
  const { t: translate, i18n } = useTranslation();

  const { language } = i18n;
  return useMemo(() => {
    const locale = language === "en" ? "en-US" : "fa-IR";
    const t = (message, values) =>
      typeof message === "string" && message
        ? translate(message, values ? { replace: values } : { skipInterpolation: true })
        : message;

    return {
      language,
      locale,
      direction: i18n.dir(language),
      t,
      apiMessage: translateMessage,
      formatDate: (date) => formatDate(date, locale),
      formatNumber: (number, options) => formatNumber(number, locale, options),
    };
  }, [i18n, language, translate]);
};

export default useLocale;
