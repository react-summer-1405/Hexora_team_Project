import { createInstance } from "i18next";
import { initReactI18next } from "react-i18next";
import { detectApiTextLanguage, readApiText } from "../interceptor/interceptor";

const i18n = createInstance();
const storageKey = "language";

const readLanguage = () => {
  try {
    return localStorage.getItem(storageKey) === "en" ? "en" : "fa";
  } catch {
    return "fa";
  }
};

const updateDocumentLanguage = (language) => {
  const root = document.documentElement;
  root.lang = language;
  root.dir = i18n.dir(language);
  document.title = i18n.t("آکادمی بحر");

  try {
    localStorage.setItem(storageKey, language);
  } catch {
    return;
  }
};

export const changeLanguage = async (language) => {
  if (language === "en" && !i18n.hasResourceBundle("en", "translation")) {
    const { default: messages } = await import("./messages.en.js");
    i18n.addResourceBundle("en", "translation", messages);
  }

  await i18n.changeLanguage(language);
};

export const initializeLanguage = async () => {
  const savedLanguage = readLanguage();

  await i18n.use(initReactI18next).init({
    lng: "fa",
    supportedLngs: ["fa", "en"],
    fallbackLng: false,
    resources: { fa: { translation: {} } },
    keySeparator: false,
    nsSeparator: false,
    interpolation: {
      prefix: "{",
      suffix: "}",
      escapeValue: false,
      missingInterpolationHandler: (_, match) => match[0],
    },
  });

  if (savedLanguage === "en") {
    try {
      await changeLanguage("en");
    } catch {
      await i18n.changeLanguage("fa");
    }
  }

  i18n.on("languageChanged", updateDocumentLanguage);
  updateDocumentLanguage(i18n.language);
};

export const translateMessage = (message, fallback) => {
  const key = typeof message === "string" ? message.trim() : "";
  if (!key) return fallback ? i18n.t(fallback) : message;

  const language = i18n.language;
  const knownTranslation = (text) => i18n.t(text, { skipInterpolation: true });
  const localized = readApiText(key, language, undefined, knownTranslation);
  const contentLanguage = detectApiTextLanguage(localized);
  return fallback && contentLanguage && contentLanguage !== language
    ? knownTranslation(fallback)
    : localized;
};
