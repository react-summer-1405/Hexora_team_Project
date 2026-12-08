import useLocale, { useApiText } from "../../../../hooks/useLocale";
import Button from "../../../../common/Button";
import blackLike from "../../../../../assets/icons/details/blackLike.svg";
import whiteLike from "../../../../../assets/icons/details/whiteLike.svg";
import whiteDislike from "../../../../../assets/icons/details/whiteDislike.svg";
import blackDislike from "../../../../../assets/icons/details/blackDislike.svg";
import { useCommentActions } from "../../../../hooks/useCommentActionCourse";
import accountIcon from "../../../../../assets/icons/account.svg";

const CommentBox = ({
  id,
  courseId,
  title,
  text,
  authorName,
  authorImage,
  date,
  likes = 0,
  dislikes = 0,
  isLiked = false,
  isDisliked = false,
}) => {
  const { formatDate, formatNumber } = useLocale();
  const apiText = useApiText();
  const { like, dislike ,deleteLike} = useCommentActions(courseId);

  return (
    <div className="flex flex-col gap-4 p-4 items-start justify-between text-start w-81 max-w-full h-70.5 rounded-[24px] bg-bg-field transition duration-300 hover:-translate-y-1">
      <div>
        <h6 className="cursor-default text-lg font-bold text-text-dark">
          {apiText(title)}
        </h6>
        <p className="cursor-default text-base font-medium text-text-muted">
          {apiText(text)}
        </p>
      </div>

      <div className="w-full flex flex-row justify-between">
        <div className="cursor-default flex flex-row gap-2 w-43.6 overflow-hidden">
          <img
            src={authorImage || accountIcon}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = accountIcon;
            }}
            className="w-10 h-10 rounded-full border shrink-0"
          />
          <div className="text-start flex flex-col min-w-0 flex-1">
            <span className="text-sm font-semibold text-text-dark truncate">
              {apiText(authorName, { name: true })}
            </span>
            <span className="text-xs font-medium text-text-muted truncate">
              {formatDate(date)}
            </span>
          </div>
        </div>

        <div className="flex flex-row items-center justify-center gap-2">
          <div className="flex flex-row items-center gap-2">
              <Button
                circle
                color={isLiked ? "bg-primary" : "bg-bg-main"}
                icon={isLiked ? whiteLike : blackLike}
                customStyle="w-8 h-8"
                disabled={like.isPending || deleteLike.isPending}
                onClick={() => {
                  if (isLiked) {
                    deleteLike.mutate(id);
                  } else {
                    like.mutate(id);
                  }
                }}
              />
            <span className="text-base font-medium text-text-dark">
              {formatNumber(likes)}
            </span>
          </div>
          <div className="flex flex-row items-center gap-2">
            <Button
              circle
              color={isDisliked ? "bg-primary" : "bg-bg-main"}
              icon={isDisliked ? whiteDislike : blackDislike}
              customStyle="w-8 h-8"
              onClick={() => {
                if (!dislike.isPending && !like.isPending) {
                  dislike.mutate(id);
                }
              }}
            />
            <span className="text-base font-medium text-text-dark">
              {formatNumber(dislikes)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommentBox;
