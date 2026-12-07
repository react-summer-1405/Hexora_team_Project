
import persian from "react-date-object/calendars/persian";
import persianLocale from "react-date-object/locales/persian_fa";
import gregorian from "react-date-object/calendars/gregorian";
import englishLocale from "react-date-object/locales/gregorian_en";

const persianCalendar = {
  calendar: persian,
  locale: persianLocale,
  format: "YYYY/MM/DD",
};

const englishCalendar = {
  calendar: gregorian,
  locale: englishLocale,
  format: "MM/DD/YYYY",
};

export const getCalendar = (language = "fa") => {
  const isPersian = language.toLowerCase().startsWith("fa");

  return isPersian ? persianCalendar : englishCalendar;
};
