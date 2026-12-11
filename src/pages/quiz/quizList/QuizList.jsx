
import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, ArrowRight, BookOpen } from "react-feather";


import { useLearningPlanner } from "../../../hooks/dashboard/useLearningPlanner";
import QuizListItem from "./QuizListItem";
import useLocale from "../../../Components/hooks/useLocale";

const DAYS = {
  saturday: "شنبه",
  sunday: "یکشنبه",
  monday: "دوشنبه",
  tuesday: "سه‌شنبه",
  wednesday: "چهارشنبه",
  thursday: "پنجشنبه",
  friday: "جمعه",
};

const QuizList = () => {
  const navigate = useNavigate();
  const { t, direction, language } = useLocale();

  const {
    plan,
    isLoading,
    isStoredDataReady,
    isError,
    quizResults,
  } = useLearningPlanner();

    const quizzes = useMemo(() => {
    if (!plan?.days) return [];

    return plan.days.flatMap((day) =>
      (day.tasks || [])
        .filter(
          (task) =>
            task.type === "quiz" &&
            task.quizId &&
            task.quiz
        )
        .map((task) => ({
          ...task.quiz,
          quizId: task.quizId,
          day: day.day,
          taskTitle: task.title,
        }))
    );
  }, [plan]);

  const handleQuizClick = (quizId) => {
    navigate(`/dashboard/myPlan/quiz/${quizId}`);
  };

  const getDayLabel = (day) => {
    const dayName = DAYS[day];

    if (!dayName) return t("روز نامشخص");

    if (language === "fa") return dayName;

    const englishDays = {
      saturday: "Saturday",
      sunday: "Sunday",
      monday: "Monday",
      tuesday: "Tuesday",
      wednesday: "Wednesday",
      thursday: "Thursday",
      friday: "Friday",
    };

    return englishDays[day] || dayName;
  };

  if (isLoading || !isStoredDataReady) {
    return (
      <div
        dir={direction}
        className="p-6 text-center text-text-muted"
      >
        {t("در حال دریافت آزمون‌ها...")}
      </div>
    );
  }

  if (isError) {
    return (
      <div
        dir={direction}
        className="flex flex-col items-center gap-3 rounded-xl border border-border p-8 text-center"
      >
        <AlertCircle size={32} className="text-danger" />

        <p className="text-sm text-text-muted">
          {t("دریافت اطلاعات آزمون‌ها با خطا مواجه شد.")}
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
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-bold text-text-dark dark:text-text-light">
            <BookOpen size={23} className="text-primary" />
            {t("فهرست آزمون‌ها")}
          </h1>

          <p className="mt-2 text-sm text-text-muted">
            {t("تمام آزمون‌های تولیدشده در برنامه هفتگی شما")}
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/dashboard/myPlan")}
          className="flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm text-text-muted transition hover:border-primary hover:text-primary"
        >
          <ArrowRight size={17} />
          {t("بازگشت به برنامه")}
        </button>
      </div>

      {/* Quiz count */}
      <div className="rounded-xl border border-border bg-bg-main p-4">
        <p className="text-sm text-text-muted">
          {t("تعداد کل آزمون‌ها")}
        </p>

        <p className="mt-2 text-2xl font-bold text-primary">
          {quizzes.length}
        </p>
      </div>

      {/* Quiz list */}
      {quizzes.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {quizzes.map((quiz) => (
            <QuizListItem
              key={quiz.quizId}
              quiz={quiz}
              dayLabel={getDayLabel(quiz.day)}
              history={quizResults?.[quiz.quizId] || []}
              onClick={handleQuizClick}
              t={t}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-bg-main p-10 text-center">
          <BookOpen size={40} className="text-text-muted" />

          <h3 className="font-semibold text-text-dark dark:text-text-light">
            {t("هنوز آزمونی ندارید")}
          </h3>

          <p className="max-w-md text-sm leading-6 text-text-muted">
            {t("با ساخت برنامه مطالعاتی هوشمند، آزمون‌های مرتبط با برنامه شما ایجاد می‌شوند.")}
          </p>

          <button
            type="button"
            onClick={() => navigate("/dashboard/myPlan")}
            className="mt-2 rounded-lg bg-primary px-5 py-2.5 text-sm text-white hover:bg-primary-hover"
          >
            {t("رفتن به برنامه مطالعاتی")}
          </button>
        </div>
      )}
    </section>
  );
};

export default QuizList;
