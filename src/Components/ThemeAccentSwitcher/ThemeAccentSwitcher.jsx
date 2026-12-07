import { useEffect, useState } from "react";

const STORAGE_KEY = "hexora-selected-accent";

const COLOR_OPTIONS = [
  { id: "purple", label: "بنفش", hex: "#7c3aed" },
  { id: "red", label: "قرمز", hex: "#ef4444" },
  { id: "blue", label: "آبی", hex: "#3772ff" },
  { id: "green", label: "سبز", hex: "#10b981" },
];

function applyAccentToDom(colorId) {
  const isValid = COLOR_OPTIONS.some((item) => item.id === colorId);
  const resolved = isValid ? colorId : "blue";
  document.documentElement.setAttribute("data-accent", resolved);
  return resolved;
}

export default function ThemeAccentSwitcher() {
  const [selectedColor, setSelectedColor] = useState("blue");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      const savedColor = localStorage.getItem(STORAGE_KEY);
      if (!savedColor) {
        localStorage.setItem(STORAGE_KEY, "blue");
        applyAccentToDom("blue");
        setSelectedColor("blue");
      } else {
        const applied = applyAccentToDom(savedColor);
        setSelectedColor(applied);
      }
    } catch {
      applyAccentToDom("blue");
      setSelectedColor("blue");
    }
  }, []);

  const handleSelectColor = (colorId) => {
    const applied = applyAccentToDom(colorId);
    setSelectedColor(applied);
    try {
      localStorage.setItem(STORAGE_KEY, applied);
    } catch {}
    setOpen(false);
  };

  const activeHex =
    COLOR_OPTIONS.find((item) => item.id === selectedColor)?.hex || "#3772ff";

  return (
    <div className="relative inline-flex items-center">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-bg-field px-3.5 py-2 text-xs font-medium text-text-dark transition-colors hover:border-primary"
      >
        <span
          className="h-3.5 w-3.5 rounded-full border border-white/40"
          style={{ backgroundColor: activeHex }}
        />
        <span>تغییر رنگ تم</span>
      </button>

      {open && (
        <div className="absolute bottom-full z-50 mb-2 flex items-center gap-2.5 rounded-xl border border-border bg-bg-main p-2.5 shadow-lg">
          {COLOR_OPTIONS.map((item) => {
            const isActive = item.id === selectedColor;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectColor(item.id)}
                title={item.label}
                aria-label={item.label}
                className={`h-7 w-7 cursor-pointer rounded-full transition-transform hover:scale-110 ${
                  isActive
                    ? "ring-2 ring-primary ring-offset-2 ring-offset-bg-main"
                    : "opacity-85 hover:opacity-100"
                }`}
                style={{ backgroundColor: item.hex }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
