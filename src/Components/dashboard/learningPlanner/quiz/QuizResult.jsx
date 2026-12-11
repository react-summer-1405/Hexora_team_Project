
import {
  Book,
  CheckCircle,
  XCircle,
  RotateCcw,
} from "react-feather";

const QuizResult = ({
  result,
  questions,
  onRetry,
  onBack,
  t,
}) => {
  return (
    <div className="space-y-6">
      <div className="rounded-xl bg-primary/10 p-6 text-center">
        <Book size={40} className="mx-auto text-primary" />

        <h2 className="mt-3 text-lg font-semibold text-text-dark dark:text-text-light">
          {t("نتیجه آزمون")}
        </h2>

        <p className="mt-3 text-4xl font-bold text-primary">
          {result.score} / {result.totalQuestions}
        </p>

        <p className="mt-2 text-sm text-text-muted">
          {result.percentage}%
        </p>
      </div>

      <div className="space-y-4">
        <h3 className="font-semibold text-text-dark dark:text-text-light">
          {t("بررسی پاسخ‌ها")}
        </h3>

        {result.questionResults.map((item, index) => (
          <div
            key={item.questionId}
            className="rounded-xl border border-border p-4"
          >
            <div className="flex items-start gap-2">
              {item.isCorrect ? (
                <CheckCircle
                  size={19}
                  className="mt-1 shrink-0 text-success"
                />
              ) : (
                <XCircle
                  size={19}
                  className="mt-1 shrink-0 text-danger"
                />
              )}

              <div className="min-w-0 flex-1">
                <p className="font-medium text-text-dark dark:text-text-light">
                  {index + 1}. {item.question}
                </p>

                <p className="mt-2 text-sm text-text-muted">
                  {t("پاسخ شما")}:{" "}
                  {item.selectedAnswer === null
                    ? t("بدون پاسخ")
                    : questions[index].options[item.selectedAnswer]}
                </p>

                <p className="mt-1 text-sm text-text-muted">
                  {t("پاسخ صحیح")}:{" "}
                  {questions[index].options[item.correctAnswer]}
                </p>

                <p className="mt-3 text-sm leading-6 text-text-muted">
                  {item.explanation}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onRetry}
          className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-border px-4 py-3 text-sm text-text-dark dark:text-text-light hover:border-primary"
        >
          <RotateCcw size={17} />
          {t("تلاش مجدد")}
        </button>

        <button
          type="button"
          onClick={onBack}
          className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm text-white hover:bg-primary-hover"
        >
          {t("بازگشت به برنامه")}
        </button>
      </div>
    </div>
  );
};

export default QuizResult;
