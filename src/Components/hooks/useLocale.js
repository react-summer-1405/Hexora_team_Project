import { useEffect, useMemo, useSyncExternalStore } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { translateMessage } from "../../core/i18n/i18n";
import { formatDate, formatNumber } from "./formatters";
import {
  getApiTranslationReader,
  projectApiData,
  queueApiTranslations,
  subscribeToApiTranslations,
} from "../../core/interceptor/interceptor";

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
  const language = i18n.language;
  const lookup = useSyncExternalStore(
    subscribeToApiTranslations,
    getApiTranslationReader,
    getApiTranslationReader,
  );
  const read = useMemo(() => {
    const knownTranslation = (text) => t(text, { skipInterpolation: true });
    return (value, pending) => lookup(value, language, pending, knownTranslation);
  }, [language, lookup, t]);

  return { language, read };
}

export function useApiText() {
  const { language, read } = useApiLanguage();
  const pending = new Set();

  useEffect(() => {
    void queueApiTranslations(pending, language);
  });

  return (value) => read(value, pending);
}

export function useLocalizedApiData(data) {
  const { language, read } = useApiLanguage();

  const { localized, pending } = useMemo(() => {
    const pending = new Set();
    const localized = projectApiData(data, (value) => read(value, pending));
    return { localized, pending };
  }, [data, read]);

  useEffect(() => {
    void queueApiTranslations(pending, language);
  }, [pending, language]);

  return localized;
}

export function useLocalizedQuery(options) {
  const result = useQuery(options);
  const data = useLocalizedApiData(result.data);
  return data === result.data ? result : { ...result, data };
}
