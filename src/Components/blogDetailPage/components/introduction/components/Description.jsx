import useLocale from "../../../../hooks/useLocale";
import grayStar from "../../../../../assets/icons/details/grayStar.svg";
import yellowStar from "../../../../../assets/icons/details/yellowStar.svg";
import attachment from "../../../../../assets/icons/details/attachment.svg";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { setBlogRating } from "../../../../../core/services/blogs/blogHandling";
import Button from "../../../../common/Button";
import EditorRenderer from "../../../../common/texts/EditorRenderer";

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
    onSuccess: (data) => toast.success(apiMessage(data?.message, "امتیاز شما ثبت شد")),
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
    <div className="description w-full flex flex-col gap-4 px-4 items-start text-start cursor-default">
      {miniDescribe && (
        <p className="text-base font-bold text-text-dark">{miniDescribe}</p>
      )}
      <div className="texts text-base font-medium text-text-dark w-full  overflow-hidden ">
        <EditorRenderer data={describe}/>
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
