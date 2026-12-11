
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AlertCircle } from "react-feather";

import useLocale from "../../Components/hooks/useLocale";
import { useLearningPlanner } from "../../hooks/dashboard/useLearningPlanner";
import { calculateQuizResult } from "../../core/services/ai/learningPlanner/quiz/quizService";
import QuizHeader from "../../Components/dashboard/learningPlanner/quiz/QuizHeader";
import QuizTimer from "../../Components/dashboard/learningPlanner/quiz/QuizTimer";
import QuizHistory from "../../Components/dashboard/learningPlanner/quiz/QuizHistory";
import QuizResult from "../../Components/dashboard/learningPlanner/quiz/QuizResult";
import QuizProgress from "../../Components/dashboard/learningPlanner/quiz/QuizProgress";
import QuizQuestion from "../../Components/dashboard/learningPlanner/quiz/QuizQuestion";
import QuizNavigation from "../../Components/dashboard/learningPlanner/quiz/QuizNavigation";



const EXAM_DURATION = 6 * 60;

const QuizPage = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();

  const { t, direction, language } = useLocale();

  const {
    plan,
    isLoading,
    isStoredDataReady,
    submitQuizResult,
    quizResults,
  } = useLearningPlanner();

  const [remainingTime, setRemainingTime] = useState(EXAM_DURATION);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [submitError, setSubmitError] = useState("");

  const quiz = useMemo(() => {
    if (!plan?.days || !quizId) return null;

    for (const day of plan.days) {
      const task = day.tasks?.find(
        (item) => item.type === "quiz" && item.quizId === quizId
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

  const formatAttemptDate = (date) => {
    if (!date) return t("تاریخ نامشخص");

    return new Date(date).toLocaleString(
      language === "fa" ? "fa-IR" : "en-US",
      {
        dateStyle: "medium",
        timeStyle: "short",
      }
    );
  };

  const handleAnswer = (optionIndex) => {
    if (result || !question) return;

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
      questions.some(
        (item) => !Number.isInteger(answers[item.id])
      )
    ) {
      setSubmitError(t("لطفاً به تمام سؤال‌ها پاسخ دهید."));
      return;
    }

    try {
      const calculatedResult = calculateQuizResult(
        quiz,
        answers
      );

      const isSaved = submitQuizResult(
        quizId,
        calculatedResult
      );

      if (!isSaved) {
        setSubmitError(
          t("ذخیره نتیجه آزمون امکان‌پذیر نبود.")
        );
        return;
      }

      setResult(calculatedResult);
    } catch (error) {
      setSubmitError(
        t(error.message || "محاسبه نتیجه آزمون ناموفق بود.")
      );
    }
  };

  useEffect(() => {
    if (!quiz || result) return;

    const timer = setInterval(() => {
      setRemainingTime((prev) => Math.max(prev - 1, 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [quiz, result]);

  useEffect(() => {
    if (remainingTime === 0 && !result && quiz) {
      handleSubmit(true);
    }
  }, [remainingTime, result, quiz]);

  // Retry quiz
  const handleRetry = () => {
    setAnswers({});
    setResult(null);
    setCurrentQuestion(0);
    setSubmitError("");
    setRemainingTime(EXAM_DURATION);
  };

  if (isLoading || !isStoredDataReady) {
    return (
      <div
        dir={direction}
        className="p-6 text-center text-text-muted"
      >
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
      <QuizHeader
        quiz={quiz}
        attemptsCount={history.length}
        onBack={() => navigate(-1)}
        t={t}
      />

      {!result && (
        <QuizTimer remainingTime={remainingTime} />
      )}

      <QuizHistory
        history={history}
        formatAttemptDate={formatAttemptDate}
        t={t}
      />

      {result ? (
        <QuizResult
          result={result}
          questions={questions}
          onRetry={handleRetry}
          onBack={() => navigate(-1)}
          t={t}
        />
      ) : (
        <>
          <QuizProgress
            currentQuestion={currentQuestion}
            totalQuestions={questions.length}
            answeredCount={Object.keys(answers).length}
            t={t}
          />

          <QuizQuestion
            question={question}
            questionNumber={currentQuestion}
            selectedAnswer={answers[question?.id]}
            onAnswer={handleAnswer}
          />

          {submitError && (
            <p className="rounded-lg bg-danger/10 p-3 text-sm text-danger">
              {submitError}
            </p>
          )}

          <QuizNavigation
            currentQuestion={currentQuestion}
            totalQuestions={questions.length}
            onPrevious={() =>
              setCurrentQuestion((prev) => prev - 1)
            }
            onNext={() =>
              setCurrentQuestion((prev) => prev + 1)
            }
            onSubmit={() => handleSubmit()}
            t={t}
          />
        </>
      )}
    </section>
  );
};

export default QuizPage;
