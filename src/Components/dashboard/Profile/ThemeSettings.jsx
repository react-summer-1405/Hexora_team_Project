import { useEffect, useState } from "react";
import useLocale from "../../hooks/useLocale";

const ACCENT_STORAGE_KEY = "hexora-selected-accent";

const THEME_OPTIONS = [
  {
    id: "blue",
    label: "آبی",
    description: "رنگ پیش‌فرض و رسمی داشبورد",
    hex: "#3772ff",
  },
  {
    id: "purple",
    label: "بنفش",
    description: "حالت مدرن و متمایز",
    hex: "#7c3aed",
  },
  {
    id: "red",
    label: "قرمز",
    description: "پرانرژی و شاخص",
    hex: "#ef4444",
  },
  {
    id: "green",
    label: "سبز",
    description: "آرامش‌بخش و تمیز",
    hex: "#10b981",
  },
];

function applyAccentColor(colorId) {
  const isValid = THEME_OPTIONS.some((item) => item.id === colorId);
  const resolved = isValid ? colorId : "blue";
  document.documentElement.setAttribute("data-accent", resolved);
  try {
    localStorage.setItem(ACCENT_STORAGE_KEY, resolved);
  } catch {}
  return resolved;
}

export default function ThemeSettings() {
  const { t, direction } = useLocale();
  const [selectedColor, setSelectedColor] = useState("blue");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(ACCENT_STORAGE_KEY);
      if (!saved) {
        const initial = applyAccentColor("blue");
        setSelectedColor(initial);
      } else {
        const applied = applyAccentColor(saved);
        setSelectedColor(applied);
      }
    } catch {
      setSelectedColor("blue");
    }
  }, []);

  const handleSelectColor = (colorId) => {
    const applied = applyAccentColor(colorId);
    setSelectedColor(applied);
  };

  const activeOption =
    THEME_OPTIONS.find((item) => item.id === selectedColor) || THEME_OPTIONS[0];

  return (
    <div
      dir={direction}
      className="flex flex-col gap-6 rounded-[24px] border border-border bg-bg-light p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <h3 className="text-lg font-bold text-text-dark">{t("تغییر تم")}</h3>
          <p className="mt-1 text-xs text-text-muted sm:text-sm">
            {t(
              "رنگ اصلی داشبورد را انتخاب کنید؛ تغییر بلافاصله اعمال و ذخیره می‌شود.",
            )}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {THEME_OPTIONS.map((option) => {
          const isSelected = selectedColor === option.id;

          return (
            <button
              key={option.id}
              type="button"
              onClick={() => handleSelectColor(option.id)}
              className={`flex cursor-pointer items-center justify-between gap-4 rounded-2xl border p-4 text-start transition-all ${
                isSelected
                  ? "border-primary bg-bg-main shadow-sm ring-2 ring-primary/25"
                  : "border-border bg-bg-main/70 hover:border-primary/60 hover:bg-bg-main"
              }`}
            >
              <div className="flex items-center gap-3.5">
                <span
                  className="h-10 w-10 shrink-0 rounded-full border border-black/10 shadow-inner"
                  style={{ backgroundColor: option.hex }}
                />
                <div>
                  <p className="text-sm font-bold text-text-dark">
                    {t(option.label)}
                  </p>
                  <p className="mt-0.5 text-xs text-text-muted">
                    {t(option.description)}
                  </p>
                </div>
              </div>

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  isSelected
                    ? "bg-primary text-white"
                    : "bg-bg-field text-text-muted"
                }`}
              >
                {isSelected ? t("فعال") : t("انتخاب")}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
