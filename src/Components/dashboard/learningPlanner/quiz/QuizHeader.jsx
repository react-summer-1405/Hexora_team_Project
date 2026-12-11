
import { ArrowRight } from "react-feather";

const QuizHeader = ({ quiz, attemptsCount, onBack, t }) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 text-sm text-text-muted hover:text-primary"
        >
          <ArrowRight size={17} />
          {t("بازگشت به برنامه")}
        </button>

        <span className="text-xs text-text-muted">
          {t("تعداد تلاش‌های قبلی")}: {attemptsCount}
        </span>
      </div>

      <div>
        <h1 className="text-xl font-bold text-text-dark dark:text-text-light">
          {quiz.title}
        </h1>

        <p className="mt-2 text-sm text-text-muted">
          {quiz.topic}
        </p>
      </div>
    </div>
  );
};

export default QuizHeader;
