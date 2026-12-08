import { useEffect, useMemo, useSyncExternalStore } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { translateMessage } from "../../core/i18n/i18n";
import {
  getApiDataReader,
  queueApiTranslations,
  readApiText,
  subscribeToApiTranslations,
} from "../../core/interceptor/interceptor";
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

function useApiLanguage() {
  const { t, i18n } = useTranslation();
  const readData = useSyncExternalStore(
    subscribeToApiTranslations,
    getApiDataReader,
    getApiDataReader,
  );
  return { language: i18n.language, t, readData };
}

export function useApiData(data) {
  const { language, t, readData } = useApiLanguage();
  const { localized, pending } = useMemo(() => {
    const pending = new Set();
    const translateLabel = (label) => t(label, { skipInterpolation: true });
    const localized = readData(data, language, pending, translateLabel);
    return { localized, pending };
  }, [data, language, t, readData]);

  useEffect(() => {
    void queueApiTranslations(pending, language);
  }, [pending, language]);

  return localized;
}

export function useApiText() {
  const { language, t } = useApiLanguage();
  const pending = new Set();
  const translateLabel = (label) => t(label, { skipInterpolation: true });

  useEffect(() => {
    void queueApiTranslations(pending, language);
  });

  return (value, { name = false } = {}) => readApiText(value, language, pending, translateLabel, name);
}

export function useApiQuery(options) {
  const result = useQuery(options);
  const data = useApiData(result.data);
  return data === result.data ? result : { ...result, data };
}
