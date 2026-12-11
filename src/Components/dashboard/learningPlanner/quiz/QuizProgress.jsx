
const QuizProgress = ({
  currentQuestion,
  totalQuestions,
  answeredCount,
  t,
}) => {
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-xs text-text-muted">
        <span>
          {t("سؤال")} {currentQuestion + 1} {t("از")} {totalQuestions}
        </span>

        <span>
          {answeredCount} / {totalQuestions}
        </span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-bg-field">
        <div
          className="h-full rounded-full bg-primary transition-all"
          style={{
            width: `${((currentQuestion + 1) / totalQuestions) * 100}%`,
          }}
        />
      </div>
    </div>
  );
};

export default QuizProgress;
