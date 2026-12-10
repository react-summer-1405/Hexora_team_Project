import { Skeleton } from "@heroui/react";
import LearningPreferences from "./LearningPreferences";
import useLocale from "../../hooks/useLocale";
import { AlertCircle, RefreshCw, Star, } from "react-feather";
import { useLearningPlanner } from "../../../hooks/dashboard/useLearningPlanner";
import WeeklyPlan from "./WeeklyPlan";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const LearningPlanner = () => {
  const { t, direction } = useLocale();
  const [isRetrying, setIsRetrying] = useState(false);
const navigate = useNavigate();

const handleQuizClick = (quizId) => {
  navigate(`/dashboard/myPlan/quiz/${quizId}`);
};
  const {
    preferences,
    plan,
    isLoading,
    isError,
    isGenerating,
    generationError,
    isStoredDataReady,
    updatePreferences,
    generatePlan,
    setTaskCompleted,
    progress,
    refetchAll,
    quizResults
  } = useLearningPlanner();

  const handleRetry = async () => {
    try {
      setIsRetrying(true);
      await refetchAll();
    } finally {
      setIsRetrying(false);
    }
  };

  if (isLoading || !isStoredDataReady) {
    return (
      <div className="space-y-4" dir={direction}>
        <Skeleton className="rounded-xl">
          <div className="h-10 w-56 rounded-xl bg-default-200" />
        </Skeleton>

        <Skeleton className="rounded-xl">
          <div className="h-32 w-full rounded-xl bg-default-200" />
        </Skeleton>

        <Skeleton className="rounded-xl">
          <div className="h-64 w-full rounded-xl bg-default-200" />
        </Skeleton>
      </div>
    );
  }

  if (isError) {
    return (
      <div
        dir={direction}
        className="flex flex-col items-center gap-3 rounded-xl border border-border p-6 text-center"
      >
        <AlertCircle size={32} className="text-danger" />

        <p className="text-text-dark dark:text-text-light">
          {t("دریافت اطلاعات با خطا مواجه شد.")}
        </p>

        <button
          type="button"
          onClick={handleRetry}
          disabled={isRetrying}
          className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw size={16} className={isRetrying ? "animate-spin" : ""} />

          {isRetrying ? t("در حال تلاش مجدد...") : t("تلاش مجدد")}
        </button>
      </div>
    );
  }


  return (
    <div dir={direction} className="space-y-6">
      <LearningPreferences
        initialValue={preferences}
        onSave={updatePreferences}
        isGenerating={isGenerating}
      />

      <section className="rounded-xl border border-border bg-bg-main p-5 ">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col items-start">
            <h2 className="text-lg font-semibold text-text-dark dark:text-text-light">
              {t("برنامه مطالعاتی هوشمند")}
            </h2>

            <p className="mt-2 text-sm text-text-muted">
              {t("با توجه به شرایط و زمان آزاد خود، برنامه هفتگی بسازید.")}
            </p>
          </div>

          <button
            type="button"
            onClick={generatePlan}
            disabled={isGenerating || !preferences}
            className="flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-medium text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isGenerating ? (
              <RefreshCw size={18} className="animate-spin" />
            ) : (
              <Star size={18} />
            )}

            {isGenerating
              ? t("در حال ساخت برنامه...")
              : plan
                ? t("ساخت مجدد برنامه")
                : t("ساخت برنامه هفتگی")}
          </button>
        </div>

        {generationError && (
          <div className="mt-4 rounded-lg bg-danger/10 p-3 text-sm text-danger">
            {t(generationError)}
          </div>
        )}
      </section>

      {plan && (
<WeeklyPlan
  plan={plan}
  progress={progress}
  onTaskCompleted={setTaskCompleted}
  onQuizClick={handleQuizClick}
    quizResults={quizResults}

/>
      )}
    </div>
  );
};

export default LearningPlanner;
