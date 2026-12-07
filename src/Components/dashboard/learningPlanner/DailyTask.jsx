
import {
  CheckCircle,
  Circle,
  Clock,
  BookOpen,
  Repeat,
} from "react-feather";
import useLocale from "../../hooks/useLocale";


const DailyTask = ({ task, isCompleted, onToggle }) => {
  const { t, direction } = useLocale();

  const taskTypes = {
    study: {
      label: "مطالعه",
      icon: BookOpen,
    },
    review: {
      label: "مرور",
      icon: Repeat,
    },
    practice: {
      label: "تمرین",
      icon: CheckCircle,
    },
  };

  const currentType = taskTypes[task.type] || taskTypes.study;
  const TypeIcon = currentType.icon;

  return (
    <div
      dir={direction}
className={`flex items-start gap-3 rounded-xl border p-4 transition ${
  isCompleted
    ? "border-primary/30 bg-primary/5"
    : "border-border bg-bg-main dark:bg-bg-lightDark"
}`}
    >
      {/* دکمه وضعیت انجام */}
      <button
        type="button"
        onClick={onToggle}
        aria-label={
          isCompleted
            ? t("لغو انجام فعالیت")
            : t("ثبت انجام فعالیت")
        }
        aria-pressed={isCompleted}
        className="mt-1 shrink-0 text-primary transition hover:scale-110"
      >
        {isCompleted ? (
          <CheckCircle size={22} />
        ) : (
          <Circle size={22} />
        )}
      </button>

      {/* اطلاعات فعالیت */}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h4
            className={`font-medium ${
              isCompleted
                ? "text-text-muted line-through"
                : "text-text-dark dark:text-text-light"
            }`}
          >
            {task.title}
          </h4>

          <span className="flex items-center gap-1 rounded-full bg-primary/10 px-2 py-1 text-xs text-primary">
            <TypeIcon size={13} />
            {t(currentType.label)}
          </span>
        </div>

        {task.description && (
          <p className="mt-2 text-sm leading-6 text-text-muted">
            {task.description}
          </p>
        )}

        {/* زمان فعالیت */}
        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-text-muted">
          <span className="flex items-center gap-1">
            <Clock size={14} />
            {task.startTime} - {task.endTime}
          </span>

          <span>
            {task.duration} {t("دقیقه")}
          </span>

          {task.repeatWeekly && (
            <span className="flex items-center gap-1">
              <Repeat size={13} />
              {t("تکرار هفتگی")}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default DailyTask;
