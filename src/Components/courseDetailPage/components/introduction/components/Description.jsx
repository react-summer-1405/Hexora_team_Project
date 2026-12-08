import useLocale from "../../../../hooks/useLocale";
import grayStar from "../../../../../assets/icons/details/grayStar.svg";
import yellowStar from "../../../../../assets/icons/details/yellowStar.svg";
import attachment from "../../../../../assets/icons/details/attachment.svg";
import Button from "../../../../common/Button";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { setCourseRating } from "../../../../../core/services/courses/courseHandling";
import toast from "react-hot-toast";
import EditorRenderer from "../../../../common/texts/EditorRenderer";
import AIButton from "../../../../common/buttons/AIButton";
import { useDispatch } from "react-redux";
import { getCourseComments } from "../../../../../core/services/courses/courseComments";
import getCourseById from "../../../../../core/services/courses/getCourseById";
import { analyzeCourseWithAI } from "../../../../../core/services/ai/analyzeWithAI/analyzeCourse";
import { openAssistantWithMessage } from "../../../../features/aiAssistant/aiAssistantSlice";
import { useRef } from "react";

const Description = ({
  miniDescribe,
  describe,
  courseId,
  userRate: serverUserRate = 0,
}) => {
  const { t, formatNumber, apiMessage } = useLocale();
  const handleCopy = () => navigator.clipboard.writeText(window.location.href);

  const queryClient = useQueryClient();
  const aiToastRef = useRef(null);

  const [hoverRate, setHoverRate] = useState(0);
  const [userRate, setUserRate] = useState(serverUserRate);

  useEffect(() => {
    setUserRate(serverUserRate);
  }, [serverUserRate, courseId]);

  const ratingMutation = useMutation({
    mutationFn: (rateNumber) => setCourseRating({ courseId, rateNumber }),
    onMutate: (rateNumber) => {
      const prev = userRate;
      setUserRate(rateNumber);
      return { prev };
    },
    onError: (error, _rate, context) => {
      setUserRate(context?.prev ?? 0);
      toast.error(apiMessage(error.response?.data?.message, "مشکلی پیش آمد"));
    },
    onSuccess: (data) =>
      toast.success(apiMessage(data?.message, "امتیاز شما ثبت شد")),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["getCourseById"] });
    },
  });

  const activeRate = hoverRate || userRate;

  const handleRate = (rate) => {
    if (ratingMutation.isPending) return;
    ratingMutation.mutate(rate);
  };

  const dispatch = useDispatch();

  const [shouldAnalyze, setShouldAnalyze] = useState(false);

  const {
    data: course,
    isLoading: isCourseLoading,
    isError: isCourseError,
  } = useQuery({
    queryKey: ["course-analysis-info", courseId],
    queryFn: () => getCourseById(courseId),
    enabled: shouldAnalyze && !!courseId,
    staleTime: 5 * 60 * 1000,
  });

  const {
    data: comments,
    isLoading: isCommentsLoading,
    isError: isCommentsError,
  } = useQuery({
    queryKey: ["course-analysis-comments", courseId],
    queryFn: () => getCourseComments(courseId),
    enabled: shouldAnalyze && !!courseId,
    staleTime: 5 * 60 * 1000,
  });

  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const handleAnalyzeClick = () => {
    aiToastRef.current = toast.loading("در حال دریافت پاسخ از هوش مصنوعی...");

    setShouldAnalyze(true);
  };

  useEffect(() => {
    const analyze = async () => {
      if (!shouldAnalyze || !course || !comments) return;

      try {
        setIsAnalyzing(true);

        const result = await analyzeCourseWithAI(course, comments);

        dispatch(openAssistantWithMessage(result.content));

        toast.dismiss(aiToastRef.current);
        aiToastRef.current = null;

        toast.success("تحلیل دوره با موفقیت انجام شد.");
      } catch (error) {
        console.error("Course Analysis Error:", error);

        toast.dismiss(aiToastRef.current);
        aiToastRef.current = null;

        toast.error("تحلیل دوره با مشکل مواجه شد.");
      } finally {
        setIsAnalyzing(false);
        setShouldAnalyze(false);
      }
    };

    analyze();
  }, [shouldAnalyze, course, comments, dispatch]);

  useEffect(() => {
    if (!shouldAnalyze) return;

    if (isCourseError || isCommentsError) {
      toast.dismiss(aiToastRef.current);
      aiToastRef.current = null;

      toast.error("دریافت اطلاعات دوره با مشکل مواجه شد.");
      setShouldAnalyze(false);
    }
  }, [shouldAnalyze, isCourseError, isCommentsError]);
  return (
    <div className="description flex flex-col gap-4 px-4 items-start text-start cursor-default">
      <h6 className="text-[20px] font-bold text-text-muted">
        {t("توضیحات دوره")}
      </h6>
      {miniDescribe && (
        <h5 className="text-base font-bold text-text-dark">{miniDescribe}</h5>
      )}
      <div className="texts w-full  text-base font-medium text-text-dark whitespace-pre-line">
        <EditorRenderer data={describe} />
      </div>
      <div className="rate-row flex flex-row flex-wrap justify-start items-center gap-4">
        <span className="text-base font-semibold text-primary">
          {t("امتیاز بدید")}
        </span>
        <div
          className="flex flex-row gap-0.5"
          onMouseLeave={() => setHoverRate(0)}
        >
          {Array.from({ length: 5 }, (_, i) => {
            const value = i + 1;
            return (
              <button
                key={value}
                type="button"
                disabled={ratingMutation.isPending}
                onMouseEnter={() => setHoverRate(value)}
                onClick={() => handleRate(value)}
                className="cursor-pointer rate-star"
              >
                <img
                  src={value <= activeRate ? yellowStar : grayStar}
                  alt={t("{count} ستاره", { count: formatNumber(value) })}
                  className="w-7 h-7"
                />
              </button>
            );
          })}
        </div>
        <Button
          content={t("کپی کردن لینک صفحه")}
          customStyle="border border-primary dark:border-border"
          textColor="text-primary"
          color="bg-bg-main"
          icon={attachment}
          iconSize="dark:invert-0"
          onClick={handleCopy}
        />
      </div>

      <AIButton
        content={
          isAnalyzing || shouldAnalyze
            ? t("در حال تحلیل دوره...")
            : t("تحلیل توسط هوش مصنوعی")
        }
        isLoading={isAnalyzing}
        isActive={shouldAnalyze || isAnalyzing}
        disabled={shouldAnalyze || isAnalyzing}
        onClick={handleAnalyzeClick}
      />
    </div>
  );
};

export default Description;
