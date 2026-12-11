
import { BookOpen, Clock, PlayCircle, Award } from "react-feather";

const QuizListItem = ({
  quiz,
  dayLabel,
  history = [],
  onClick,
  t,
}) => {
  const bestAttempt = history.length
    ? history.reduce((best, current) =>
        current.score > best.score ? current : best
      )
    : null;

  return (
    <div className="space-y-5 rounded-xl border border-border bg-bg-main p-5 transition hover:border-primary/50">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex flex-col items-start gap-2">
          <h3 className="text-base font-semibold text-text-dark dark:text-text-light">
            {quiz.title}
          </h3>

          <p className="mt-2 text-sm text-text-muted">
            {quiz.topic}
          </p>
        </div>

        <span className="w-fit rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary">
          {dayLabel}
        </span>
      </div>

      <div className="flex flex-row justify-center gap-5">
        <div className="flex w-1/4 justify-center items-start gap-4 rounded-lg bg-bg-light p-3">
          <BookOpen size={17} className="shrink-0 text-primary" />

          <div>
            <p className="text-xs text-text-muted">
              {t("تعداد سؤال‌ها")}
            </p>

            <p className="mt-1 text-sm font-semibold text-text-dark dark:text-text-light">
              {quiz.questions?.length || 0}
            </p>
          </div>
        </div>

        <div className="flex w-1/4 justify-center items-start gap-4 rounded-lg bg-bg-light p-3">
          <Clock size={17} className="shrink-0 text-primary" />

          <div>
            <p className="text-xs text-text-muted">
              {t("تعداد تلاش‌ها")}
            </p>

            <p className="mt-1 text-sm font-semibold text-text-dark dark:text-text-light">
              {history.length}
            </p>
          </div>
        </div>

        <div className="flex w-1/4 justify-center items-start gap-4 rounded-lg bg-bg-light p-3">
          <Award size={17} className="shrink-0 text-primary" />

          <div>
            <p className="text-xs text-text-muted">
              {t("بهترین نمره")}
            </p>

            <p className="mt-1 text-sm font-semibold text-text-dark dark:text-text-light">
              {bestAttempt
                ? `${bestAttempt.score}/${bestAttempt.totalQuestions}`
                : t("بدون تلاش")}
            </p>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onClick(quiz.quizId)}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-medium text-white transition hover:bg-primary-hover"
      >
        <PlayCircle size={18} />
        {history.length
          ? t("مشاهده و شرکت مجدد در آزمون")
          : t("شروع آزمون")}
      </button>
    </div>
  );
};

export default QuizListItem;
