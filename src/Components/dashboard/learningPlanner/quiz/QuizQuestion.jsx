
const QuizQuestion = ({
  question,
  selectedAnswer,
  onAnswer,
}) => {
  if (!question) return null;

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold leading-8 text-text-dark dark:text-text-light">
        {question.question}
      </h2>

      <div className="space-y-3">
        {question.options.map((option, index) => {
          const isSelected = selectedAnswer === index;

          return (
            <button
              key={index}
              type="button"
              onClick={() => onAnswer(index)}
              className={`flex w-full items-center gap-3 rounded-xl border p-4 text-start text-sm transition ${
                isSelected
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border text-text-dark dark:text-text-light hover:border-primary"
              }`}
            >
              <span
                className={`flex size-7 shrink-0 items-center justify-center rounded-full border text-xs ${
                  isSelected
                    ? "border-primary bg-primary text-white"
                    : "border-border"
                }`}
              >
                {index + 1}
              </span>

              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default QuizQuestion;
