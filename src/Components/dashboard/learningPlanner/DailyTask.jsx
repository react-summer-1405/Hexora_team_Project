
import {
  CheckCircle,
  Circle,
  Clock,
  BookOpen,
  Repeat,
  HelpCircle,
  PlayCircle,
  Award,
} from "react-feather";

import useLocale from "../../hooks/useLocale";

const DailyTask = ({
  task,
  isCompleted,
  onToggle,
  onQuizClick,
  quizResults = {},
}) => {
  const { t, direction } = useLocale();

  

  const taskTypes = {
    study: { label: "مطالعه", icon: BookOpen },
    review: { label: "مرور", icon: Repeat },
    practice: { label: "تمرین", icon: CheckCircle },
    quiz: { label: "آزمونک", icon: HelpCircle },
  };

  const currentType = taskTypes[task.type] || taskTypes.study;
  const TypeIcon = currentType.icon;

  const isQuiz = task.type === "quiz";
  const hasQuiz = isQuiz && task.quizId && task.quiz;

  const attempts = quizResults?.[task.quizId] || [];
  const lastAttempt = attempts[attempts.length - 1];

  console.log({
  type: task.type,
  quizId: task.quizId,
  quiz: task.quiz,
  hasQuiz,
  onQuizClick,
});

  return (
    <div
      dir={direction}
      className={`flex items-start gap-3 rounded-xl border p-4 transition ${
        isCompleted
          ? "border-primary/30 bg-primary/5"
          : "border-border bg-bg-main"
      }`}
    >
      {isQuiz ? (
        <div className="mt-1 shrink-0 text-primary">
          <HelpCircle size={22} />
        </div>
      ) : (
        <button
          type="button"
          onClick={onToggle}
          aria-label={
            isCompleted
              ? t("لغو انجام فعالیت")
              : t("ثبت انجام فعالیت")
          }
          aria-pressed={isCompleted}
          className="mt-1 shrink-0 cursor-pointer text-primary transition hover:scale-110"
        >
          {isCompleted ? (
            <CheckCircle size={22} />
          ) : (
            <Circle size={22} />
          )}
        </button>
      )}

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

        {isQuiz && (
          <>
            {lastAttempt && (
              <div className="mt-3 flex flex-wrap items-center gap-3 rounded-lg bg-bg-light p-3 text-xs text-text-muted">
                <span className="flex items-center gap-1 font-medium text-primary">
                  <Award size={15} />
                  {t("آخرین نمره")}: {lastAttempt.score}/{lastAttempt.totalQuestions}
                </span>

                <span>
                  {lastAttempt.percentage}%
                </span>

                <span>
                  {t("تعداد تلاش‌ها")}: {attempts.length}
                </span>
              </div>
            )}

            <button
              type="button"
              disabled={!hasQuiz}
              onClick={() => hasQuiz && onQuizClick?.(task.quizId)}
              className="mt-4 flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              <PlayCircle size={16} />
              {lastAttempt
                ? t("تلاش مجدد")
                : t("شروع آزمون")}
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default DailyTask;
