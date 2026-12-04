import { useState } from "react";
import { Eye, EyeOff } from "react-feather";
import useLocale from "../../hooks/useLocale";

export default function InputGroup({
  id,
  label,
  type = "text",
  placeholder,
  value,
  onChange,
  labelClassName = "",
  error,
  dir,
}) {
  
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === "password";
  const inputType = isPassword && showPassword ? "text" : type;

  const { t, direction } = useLocale();
  const inputDirection = dir ?? (["email", "password", "tel", "url", "number"].includes(type) ? "ltr" : "auto");
  const passwordPadding = direction === "rtl" ? "pl-12" : "pr-12";
  return (
    <div className="flex w-full flex-col gap-2">
      <label
        htmlFor={id}
        className={`w-full text-start text-[13px] font-semibold text-text-dark md:text-base ${labelClassName}`}
      >
        {t(label)}
      </label>

      <div className="relative w-full">
        <input
          type={inputType}
          id={id}
          name={id}
          dir={inputDirection}
          placeholder={t(placeholder)}
          value={value}
          onChange={onChange}
          className={`h-12 w-full rounded-3xl border px-4 focus:outline-none focus:ring-2 ${
            isPassword ? passwordPadding : ""
          } ${
            inputDirection === "ltr" && direction === "rtl" ? "placeholder:text-right" : ""
          } ${
            error
              ? "border-red-500 focus:ring-red-500"
              : "border-[var(--color-border)] focus:ring-primary"
          }`}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? t("مخفی کردن رمز عبور") : t("نمایش رمز عبور")}
            className="absolute end-4 top-1/2 flex -translate-y-1/2 cursor-pointer items-center justify-center text-text-muted"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>

      {error && (
        <span className="text-start text-xs text-red-500 mt-1 ps-2">
          {t(error)}
        </span>
      )}
    </div>
  );
}
