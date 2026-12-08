import useLocale from "../../../../hooks/useLocale";
import grayStar from "../../../../../assets/icons/details/grayStar.svg";
import yellowStar from "../../../../../assets/icons/details/yellowStar.svg";
import attachment from "../../../../../assets/icons/details/attachment.svg";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { setBlogRating } from "../../../../../core/services/blogs/blogHandling";
import Button from "../../../../common/Button";
import EditorRenderer from "../../../../common/texts/EditorRenderer";
import AIButton from "../../../../common/buttons/AIButton";
import { analyzeBlogWithAI } from "../../../../../core/services/ai/analyzeWithAI/analyzeBlog";
import { openAssistantWithMessage } from "../../../../features/aiAssistant/aiAssistantSlice";
import { useDispatch } from "react-redux";
import getBlogById from "../../../../../core/services/blogs/getBlogById";

const Description = ({
  miniDescribe,
  describe,
  blogId,
  userRate: serverUserRate = 0,
}) => {
  const { t, formatNumber, apiMessage } = useLocale();
  const queryClient = useQueryClient();
  const [hoverRate, setHoverRate] = useState(0);
  const [userRate, setUserRate] = useState(serverUserRate);
  const dispatch = useDispatch();

  const [shouldAnalyze, setShouldAnalyze] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const aiToastRef = useRef(null);

  const {
    data: blogData,
    isError: isBlogError,
    error: blogError,
  } = useQuery({
    queryKey: ["getBlogId-AI-analysis", blogId],
    queryFn: () => getBlogById(blogId),
    enabled: shouldAnalyze && !!blogId,
  });

  const handleAIAnalysis = () => {
    aiToastRef.current = toast.loading("در حال دریافت پاسخ از هوش مصنوعی...");
    setShouldAnalyze(true);
  };

  useEffect(() => {
    const analyze = async () => {
      if (!shouldAnalyze || !blogData) return;

      console.log("BLOG DATA:", blogData);
      console.log("BLOG TITLE:", blogData.title);
      console.log("BLOG DESCRIPTION:", blogData.describe);
      console.log("BLOG COMMENTS:", blogData.newsComment);

      try {
        setIsAnalyzing(true);

        const result = await analyzeBlogWithAI(blogData);

        dispatch(openAssistantWithMessage(result.content));

        if (aiToastRef.current) {
          toast.dismiss(aiToastRef.current);
          aiToastRef.current = null;
        }

        toast.success("تحلیل مقاله با موفقیت انجام شد.");
      } catch (error) {
        console.error("Blog Analysis Error:", error);

        if (aiToastRef.current) {
          toast.dismiss(aiToastRef.current);
          aiToastRef.current = null;
        }

        toast.error("تحلیل مقاله با مشکل مواجه شد.");
      } finally {
        setIsAnalyzing(false);
        setShouldAnalyze(false);
      }
    };

    analyze();
  }, [shouldAnalyze, blogData, dispatch]);

  useEffect(() => {
    if (!shouldAnalyze || !isBlogError) return;

    console.error("Get Blog Error:", blogError);

    if (aiToastRef.current) {
      toast.dismiss(aiToastRef.current);
      aiToastRef.current = null;
    }

    toast.error("دریافت اطلاعات مقاله با مشکل مواجه شد.");
    setShouldAnalyze(false);
  }, [shouldAnalyze, isBlogError, blogError]);

  useEffect(() => {
    setUserRate(serverUserRate);
  }, [serverUserRate, blogId]);

  const ratingMutation = useMutation({
    mutationFn: (rateNumber) => setBlogRating({ blogId, rateNumber }),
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
      queryClient.invalidateQueries({ queryKey: ["getBlogById"] });
    },
  });

  const activeRate = hoverRate || userRate;

  const handleRate = (rate) => {
    if (ratingMutation.isPending) return;
    ratingMutation.mutate(rate);
  };

  const handleCopy = () => navigator.clipboard.writeText(window.location.href);

  return (
    <div className="description min-w-0 max-w-full w-full overflow-hidden flex flex-col gap-4 px-4 items-start text-start cursor-default">
      {miniDescribe && (
        <p className="text-base font-bold text-text-dark">{miniDescribe}</p>
      )}
      <div className="texts text-base font-medium text-text-dark w-full min-w-0 overflow-hidden">
        <EditorRenderer data={describe} />
      </div>
      <div className="flex flex-row flex-wrap justify-start items-center gap-4">
        <span className="rate-now text-base font-semibold text-primary">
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
        <AIButton
          content={
            shouldAnalyze || isAnalyzing
              ? t("در حال تحلیل مقاله...")
              : t("تحلیل مقاله با هوش مصنوعی")
          }
          isLoading={shouldAnalyze || isAnalyzing}
          isActive={shouldAnalyze || isAnalyzing}
          disabled={shouldAnalyze || isAnalyzing}
          onClick={handleAIAnalysis}
        />

        <div className="md:hidden block">
          <Button
            content={t("کپی کردن لینک صفحه")}
            customStyle="border border-primary dark:border-border"
            textColor="primary"
            color="bg-bg-main"
            icon={attachment}
            onClick={handleCopy}
          />
        </div>
      </div>
    </div>
  );
};

export default Description;
