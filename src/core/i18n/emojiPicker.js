import { Categories } from "emoji-picker-react";

const categoryLabels = [
  [Categories.SUGGESTED, "ایموجی‌های پیشنهادی"],
  [Categories.SMILEYS_PEOPLE, "چهره‌ها و افراد"],
  [Categories.ANIMALS_NATURE, "حیوانات و طبیعت"],
  [Categories.FOOD_DRINK, "خوراکی‌ها و نوشیدنی‌ها"],
  [Categories.TRAVEL_PLACES, "سفر و مکان‌ها"],
  [Categories.ACTIVITIES, "فعالیت‌ها"],
  [Categories.OBJECTS, "اشیا"],
  [Categories.SYMBOLS, "نمادها"],
  [Categories.FLAGS, "پرچم‌ها"],
];

export const getEmojiPickerConfig = (t) => ({
  categories: categoryLabels.map(([category, label]) => ({ category, name: t(label) })),
  previewConfig: { defaultCaption: t("یک ایموجی انتخاب کنید") },
  labels: {
    searchPlaceholder: t("جست‌وجوی ایموجی"),
    searchLabel: t("جست‌وجوی ایموجی"),
    searchClear: t("پاک کردن جست‌وجو"),
    searchResultsNone: t("ایموجی‌ای پیدا نشد"),
    searchResultsOne: t("یک ایموجی پیدا شد. از کلیدهای جهت بالا و پایین استفاده کنید."),
    searchResultsMany: t("%n ایموجی پیدا شد. از کلیدهای جهت بالا و پایین استفاده کنید."),
    categoryNavigation: t("دسته‌های ایموجی"),
    reactions: t("واکنش‌ها"),
    expandReactions: t("واکنش‌های بیشتر"),
    loading: t("در حال بارگذاری"),
    loadingError: t("ایموجی‌ها بارگیری نشدند"),
    retryLoading: t("تلاش دوباره"),
    skinToneNeutral: t("رنگ پوست خنثی"),
    skinToneLight: t("رنگ پوست روشن"),
    skinToneMediumLight: t("رنگ پوست متوسط رو به روشن"),
    skinToneMedium: t("رنگ پوست متوسط"),
    skinToneMediumDark: t("رنگ پوست متوسط رو به تیره"),
    skinToneDark: t("رنگ پوست تیره"),
  },
});
