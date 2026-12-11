
import { ChevronLeft, ChevronRight } from "react-feather";

const QuizNavigation = ({
  currentQuestion,
  totalQuestions,
  onPrevious,
  onNext,
  onSubmit,
  t,
}) => {
  const isLastQuestion = currentQuestion === totalQuestions - 1;

  return (
    <div className="flex items-center justify-between gap-3">
      <button
        type="button"
        disabled={currentQuestion === 0}
        onClick={onPrevious}
        className="flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm text-text-muted disabled:opacity-40"
      >
        <ChevronRight size={17} />
        {t("قبلی")}
      </button>

      {isLastQuestion ? (
        <button
          type="button"
          onClick={onSubmit}
          className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-hover"
        >
          {t("ثبت پاسخ‌ها و مشاهده نتیجه")}
        </button>
      ) : (
        <button
          type="button"
          onClick={onNext}
          className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm text-white hover:bg-primary-hover"
        >
          {t("بعدی")}
          <ChevronLeft size={17} />
        </button>
      )}
    </div>
  );
};

export default QuizNavigation;
