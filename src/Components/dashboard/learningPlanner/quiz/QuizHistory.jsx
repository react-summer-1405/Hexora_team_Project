
const QuizHistory = ({ history, formatAttemptDate, t }) => {
  if (!history.length) return null;

  const bestAttempt = history.reduce((best, current) =>
    current.score > best.score ? current : best
  );

  return (
    <div className="space-y-4 rounded-xl border border-border p-4">
      <h3 className="font-semibold text-text-dark dark:text-text-light">
        {t("تاریخچه آزمون")}
      </h3>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-bg-light p-3">
          <p className="text-xs text-text-muted">
            {t("تعداد تلاش‌ها")}
          </p>

          <p className="mt-2 text-xl font-bold text-primary">
            {history.length}
          </p>
        </div>

        <div className="rounded-lg bg-bg-light p-3">
          <p className="text-xs text-text-muted">
            {t("بهترین نمره")}
          </p>

          <p className="mt-2 text-xl font-bold text-primary">
            {bestAttempt.score}/{bestAttempt.totalQuestions}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {[...history].reverse().map((attempt, index) => (
          <div
            key={`${attempt.completedAt}-${index}`}
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-3"
          >
            <div>
              <p className="text-sm font-medium text-text-dark dark:text-text-light">
                {t("تلاش")} {index + 1}
              </p>

              <p className="mt-1 text-xs text-text-muted">
                {formatAttemptDate(attempt.completedAt)}
              </p>
            </div>

            <div className="text-end">
              <p className="font-semibold text-primary">
                {attempt.score}/{attempt.totalQuestions}
              </p>

              <p className="mt-1 text-xs text-text-muted">
                {attempt.percentage}%
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default QuizHistory;
