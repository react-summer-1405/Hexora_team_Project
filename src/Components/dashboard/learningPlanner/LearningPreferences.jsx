
import { useEffect, useState } from "react";
import { Clock, Target, Calendar, BookOpen } from "react-feather";
import useLocale from "../../hooks/useLocale";

const DAYS = [
  { value: "saturday", label: "شنبه", en: "Saturday" },
  { value: "sunday", label: "یکشنبه", en: "Sunday" },
  { value: "monday", label: "دوشنبه", en: "Monday" },
  { value: "tuesday", label: "سه‌شنبه", en: "Tuesday" },
  { value: "wednesday", label: "چهارشنبه", en: "Wednesday" },
  { value: "thursday", label: "پنجشنبه", en: "Thursday" },
  { value: "friday", label: "جمعه", en: "Friday" },
];

const LearningPreferences = ({
  initialValue,
  onSave,
  isGenerating = false,
}) => {
  const { t, language, direction } = useLocale();

  const [learningGoal, setLearningGoal] = useState(
    initialValue?.learningGoal || ""
  );

const [weeklyStudyHours, setWeeklyStudyHours] = useState(
  initialValue?.weeklyStudyHours ?? 10
);
  const [preferredDays, setPreferredDays] = useState(
    initialValue?.preferredDays || []
  );

  const [availableStartTime, setAvailableStartTime] = useState(
    initialValue?.availableStartTime || "09:00"
  );

  const [availableEndTime, setAvailableEndTime] = useState(
    initialValue?.availableEndTime || "21:00"
  );

  const [error, setError] = useState("");

  // هماهنگ شدن فرم با اطلاعات ذخیره‌شده
useEffect(() => {
  setLearningGoal(initialValue?.learningGoal || "");
  setWeeklyStudyHours(initialValue?.weeklyStudyHours ?? 10);
  setPreferredDays(initialValue?.preferredDays || []);
  setAvailableStartTime(initialValue?.availableStartTime || "09:00");
  setAvailableEndTime(initialValue?.availableEndTime || "21:00");
}, [
  initialValue?.learningGoal,
  initialValue?.weeklyStudyHours,
  initialValue?.preferredDays,
  initialValue?.availableStartTime,
  initialValue?.availableEndTime,
]);

  const toggleDay = (day) => {
    setPreferredDays((prev) =>
      prev.includes(day)
        ? prev.filter((item) => item !== day)
        : [...prev, day]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (!learningGoal.trim()) {
      setError(t("لطفاً هدف مطالعاتی خود را وارد کنید."));
      return;
    }

    if (!preferredDays.length) {
      setError(t("حداقل یک روز برای مطالعه انتخاب کنید."));
      return;
    }

    if (
      !Number.isFinite(Number(weeklyStudyHours)) ||
      Number(weeklyStudyHours) < 1 ||
      Number(weeklyStudyHours) > 80
    ) {
      setError(t("ساعات مطالعه باید بین ۱ تا ۸۰ ساعت باشد."));
      return;
    }

    if (availableStartTime >= availableEndTime) {
      setError(t("بازه زمانی انتخاب‌شده معتبر نیست."));
      return;
    }

    onSave({
      learningGoal: learningGoal.trim(),
      weeklyStudyHours: Number(weeklyStudyHours),
      preferredDays,
      availableStartTime,
      availableEndTime,
    });
  };

  const inputClass =
    "h-12 w-full rounded-2xl border border-border bg-bg-field px-4 text-sm text-text-dark outline-none transition-colors focus:border-primary";

  return (
    <form
      onSubmit={handleSubmit}
      dir={direction}
      className="flex w-full flex-col gap-6 rounded-[24px] bg-bg-light p-5 text-text-dark dark:bg-bg-field lg:p-6"
    >
      {/* Header */}
      <div className="flex items-start gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <BookOpen size={23} />
        </div>

        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-bold">
            {t("تنظیم برنامه مطالعاتی")}
          </h2>

          <p className="text-xs leading-6 text-text-muted">
            {t("اطلاعات زیر به هوش مصنوعی کمک می‌کند برنامه‌ای متناسب با زمان آزاد شما بسازد.")}
          </p>
        </div>
      </div>

      {/* Learning Goal */}
      <div className="flex flex-col gap-3">
        <label className="flex items-center gap-2 text-sm font-bold">
          <Target size={18} className="text-primary" />
          {t("هدف مطالعاتی شما")}
        </label>

        <textarea
          value={learningGoal}
          onChange={(e) => setLearningGoal(e.target.value)}
          placeholder={t("مثلاً یادگیری React و آمادگی برای ورود به بازار کار")}
          rows={3}
          className="w-full resize-none rounded-2xl border border-border bg-bg-field p-4 text-sm text-text-dark outline-none transition-colors placeholder:text-text-muted focus:border-primary"
        />
      </div>

      {/* Weekly Hours */}
      <div className="flex flex-col gap-3">
        <label className="flex items-center gap-2 text-sm font-bold">
          <Clock size={18} className="text-primary" />
          {t("ساعات مطالعه در هفته")}
        </label>

        <div className="relative">
          <input
            type="number"
            min="1"
            max="80"
            value={weeklyStudyHours}
            onChange={(e) => setWeeklyStudyHours(e.target.value)}
            className={inputClass}
          />

          <span className="absolute end-4 top-1/2 -translate-y-1/2 text-xs text-text-muted">
            {t("ساعت")}
          </span>
        </div>
      </div>

      {/* Preferred Days */}
      <div className="flex flex-col gap-3">
        <label className="flex items-center gap-2 text-sm font-bold">
          <Calendar size={18} className="text-primary" />
          {t("روزهای آزاد برای مطالعه")}
        </label>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {DAYS.map((day) => {
            const isSelected = preferredDays.includes(day.value);

            return (
              <button
                key={day.value}
                type="button"
                onClick={() => toggleDay(day.value)}
                className={`rounded-2xl border px-3 py-3 text-sm font-medium transition-colors ${
                  isSelected
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-bg-field text-text-muted hover:border-primary"
                }`}
              >
                {t(language === "fa" ? day.label : day.en)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Available Time */}
      <div className="flex flex-col gap-3">
        <label className="flex items-center gap-2 text-sm font-bold">
          <Clock size={18} className="text-primary" />
          {t("بازه زمانی آزاد")}
        </label>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-2">
            <span className="text-xs text-text-muted">
              {t("از ساعت")}
            </span>

            <input
              type="time"
              value={availableStartTime}
              onChange={(e) => setAvailableStartTime(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-xs text-text-muted">
              {t("تا ساعت")}
            </span>

            <input
              type="time"
              value={availableEndTime}
              onChange={(e) => setAvailableEndTime(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-danger/30 bg-danger/10 p-3 text-sm text-danger">
          {error}
        </div>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={isGenerating}
        className="flex h-12 w-full items-center justify-center rounded-2xl bg-primary text-sm font-bold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
      >
        {t("ذخیره تنظیمات")}
      </button>
    </form>
  );
};

export default LearningPreferences;
