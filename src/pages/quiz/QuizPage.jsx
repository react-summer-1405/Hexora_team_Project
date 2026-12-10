import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  Book,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Clock,
  RotateCcw,
  XCircle,
} from "react-feather";

import useLocale from "../../Components/hooks/useLocale";
import { useLearningPlanner } from "../../hooks/dashboard/useLearningPlanner";
import { calculateQuizResult } from "../../core/services/ai/learningPlanner/quiz/quizService";

const QuizPage = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const { t, direction, language } = useLocale();

  const EXAM_DURATION = 6 * 60;

  const [remainingTime, setRemainingTime] = useState(EXAM_DURATION);

  const { plan, isLoading, isStoredDataReady, submitQuizResult, quizResults } =
    useLearningPlanner();

  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [submitError, setSubmitError] = useState("");

  const quiz = useMemo(() => {
    if (!plan?.days || !quizId) return null;

    for (const day of plan.days) {
      const task = day.tasks?.find(
        (item) => item.type === "quiz" && item.quizId === quizId,
      );

      if (task?.quiz) {
        return task.quiz;
      }
    }

    return null;
  }, [plan, quizId]);

  const questions = quiz?.questions || [];
  const question = questions[currentQuestion];

  const history = quizResults?.[quizId] || [];

  const bestAttempt = history.length
    ? history.reduce((best, current) =>
        current.score > best.score ? current : best,
      )
    : null;

  const formatAttemptDate = (date) => {
    if (!date) return t("تاریخ نامشخص");

    return new Date(date).toLocaleString(
      language === "fa" ? "fa-IR" : "en-US",
      {
        dateStyle: "medium",
        timeStyle: "short",
      },
    );
  };

  const handleAnswer = (optionIndex) => {
    if (result) return;

    setAnswers((prev) => ({
      ...prev,
      [question.id]: optionIndex,
    }));
  };

  const handleSubmit = (isTimeUp = false) => {
    setSubmitError("");

    if (questions.length !== 6) {
      setSubmitError(t("ساختار آزمون معتبر نیست."));
      return;
    }

    if (
      !isTimeUp &&
      questions.some((item) => !Number.isInteger(answers[item.id]))
    ) {
      setSubmitError(t("لطفاً به تمام سؤال‌ها پاسخ دهید."));
      return;
    }

    try {
      const calculatedResult = calculateQuizResult(quiz, answers);

      const isSaved = submitQuizResult(quizId, calculatedResult);

      if (!isSaved) {
        setSubmitError(t("ذخیره نتیجه آزمون امکان‌پذیر نبود."));
        return;
      }

      setResult(calculatedResult);
    } catch (error) {
      setSubmitError(t(error.message || "محاسبه نتیجه آزمون ناموفق بود."));
    }
  };

  useEffect(() => {
    if (!quiz || result || remainingTime <= 0) return;

    const timer = setInterval(() => {
      setRemainingTime((prev) => Math.max(prev - 1, 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [quiz, result, remainingTime]);

  useEffect(() => {
    if (remainingTime === 0 && !result && quiz) {
      handleSubmit(true);
    }
  }, [remainingTime, result, quiz]);

  const handleRetry = () => {
    setAnswers({});
    setResult(null);
    setCurrentQuestion(0);
    setSubmitError("");
    setRemainingTime(EXAM_DURATION);
  };

  if (isLoading || !isStoredDataReady) {
    return (
      <div dir={direction} className="p-6 text-center text-text-muted">
        {t("در حال دریافت اطلاعات آزمون...")}
      </div>
    );
  }

  if (!quiz) {
    return (
      <div
        dir={direction}
        className="flex flex-col items-center gap-4 rounded-xl border border-border p-8 text-center"
      >
        <AlertCircle size={36} className="text-danger" />

        <p className="text-text-dark dark:text-text-light">
          {t("آزمون موردنظر پیدا نشد یا دیگر در برنامه فعلی وجود ندارد.")}
        </p>

        <button
          type="button"
          onClick={() => navigate(-1)}
          className="rounded-lg bg-primary px-5 py-2.5 text-sm text-white hover:bg-primary-hover"
        >
          {t("بازگشت")}
        </button>
      </div>
    );
  }

  return (
    <section
      dir={direction}
      className="mx-auto max-w-3xl space-y-6 rounded-xl border border-border bg-bg-main p-5 md:p-7"
    >
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm text-text-muted hover:text-primary"
        >
          <ArrowRight size={17} />
          {t("بازگشت به برنامه")}
        </button>

        <span className="text-xs text-text-muted">
          {t("تعداد تلاش‌های قبلی")}: {history.length}
        </span>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-text-dark dark:text-text-light">
            {quiz.title}
          </h1>

          <p className="mt-2 text-sm text-text-muted">{quiz.topic}</p>
        </div>

        {!result && (
          <div
            className={`flex items-center gap-2 rounded-lg w-25 px-4 py-2 font-semibold ${
              remainingTime <= 60
                ? "bg-danger/10 text-danger"
                : "bg-primary/10 text-primary"
            }`}
          >
            <Clock size={18} className="shrink-0" />

            <span dir="ltr" className="tabular-nums">
              {String(Math.floor(remainingTime / 60)).padStart(2, "0")}:
              {String(remainingTime % 60).padStart(2, "0")}
            </span>
          </div>
        )}
      </div>

      {history.length > 0 && (
        <div className="space-y-4 rounded-xl border border-border p-4">
          <h3 className="font-semibold text-text-dark dark:text-text-light">
            {t("تاریخچه آزمون")}
          </h3>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-bg-light p-3">
              <p className="text-xs text-text-muted">{t("تعداد تلاش‌ها")}</p>
              <p className="mt-2 text-xl font-bold text-primary">
                {history.length}
              </p>
            </div>

            <div className="rounded-lg bg-bg-light p-3">
              <p className="text-xs text-text-muted">{t("بهترین نمره")}</p>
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
      )}

      {result ? (
        <div className="space-y-6">
          <div className="rounded-xl bg-primary/10 p-6 text-center">
            <Book size={40} className="mx-auto text-primary" />

            <h2 className="mt-3 text-lg font-semibold text-text-dark dark:text-text-light">
              {t("نتیجه آزمون")}
            </h2>

            <p className="mt-3 text-4xl font-bold text-primary">
              {result.score} / {result.totalQuestions}
            </p>

            <p className="mt-2 text-sm text-text-muted">{result.percentage}%</p>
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
                    <XCircle size={19} className="mt-1 shrink-0 text-danger" />
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-text-dark dark:text-text-light">
                      {index + 1}. {item.question}
                    </p>

                    <p className="mt-2 text-sm text-text-muted">
                      {t("پاسخ شما")}:{" "}
                      {item.selectedAnswer === null
                        ? t("بدون پاسخ")
                        : quiz.questions[index].options[item.selectedAnswer]}
                    </p>

                    <p className="mt-1 text-sm text-text-muted">
                      {t("پاسخ صحیح")}:{" "}
                      {quiz.questions[index].options[item.correctAnswer]}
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
              onClick={handleRetry}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-border px-4 py-3 text-sm text-text-dark dark:text-text-light hover:border-primary"
            >
              <RotateCcw size={17} />
              {t("تلاش مجدد")}
            </button>

            <button
              type="button"
              onClick={() => navigate(-1)}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm text-white hover:bg-primary-hover"
            >
              {t("بازگشت به برنامه")}
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-text-muted">
              <span>
                {t("سؤال")} {currentQuestion + 1} {t("از")} {questions.length}
              </span>

              <span>
                {Object.keys(answers).length} / {questions.length}
              </span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-bg-field">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{
                  width: `${((currentQuestion + 1) / questions.length) * 100}%`,
                }}
              />
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-lg font-semibold leading-8 text-text-dark dark:text-text-light">
              {question?.question}
            </h2>

            <div className="space-y-3">
              {question?.options.map((option, index) => {
                const isSelected = answers[question.id] === index;

                return (
                  <button
                    key={index}
                    type="button"
                    onClick={() => handleAnswer(index)}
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

          {submitError && (
            <p className="rounded-lg bg-danger/10 p-3 text-sm text-danger">
              {submitError}
            </p>
          )}

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={currentQuestion === 0}
              onClick={() => setCurrentQuestion((prev) => prev - 1)}
              className="flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm text-text-muted disabled:opacity-40"
            >
              <ChevronRight size={17} />
              {t("قبلی")}
            </button>

            {currentQuestion < questions.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentQuestion((prev) => prev + 1)}
                className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm text-white hover:bg-primary-hover"
              >
                {t("بعدی")}
                <ChevronLeft size={17} />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-hover"
              >
                {t("ثبت پاسخ‌ها و مشاهده نتیجه")}
              </button>
            )}
          </div>
        </>
      )}
    </section>
  );
};

export default QuizPage;
