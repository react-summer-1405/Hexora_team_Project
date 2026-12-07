import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@heroui/react";
import arrowLeftIcon from "../../../assets/icons/dashboard/arrow-left-01.png";
import CommentsModal from "./CommentsModal";
import {
  getMyCourseComments,
  getMyBlogComments,
} from "../../../core/services/dashboard/comment.api";
import { useCommentActions } from "../../hooks/useCommentActionCourse";
import { useCommentActionBlog } from "../../hooks/useCommentActionBlog";
import Button from "../../common/Button";
import blackLike from "../../../assets/icons/details/blackLike.svg";
import whiteLike from "../../../assets/icons/details/whiteLike.svg";
import blackDislike from "../../../assets/icons/details/blackDislike.svg";
import whiteDislike from "../../../assets/icons/details/whiteDislike.svg";
import useLocale, { useApiText } from "../../hooks/useLocale";

const COURSE_KEY = ["myCourseComments"];
const BLOG_KEY = ["myBlogComments"];

export default function MyComments() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { t, formatDate, formatNumber } = useLocale();
  const apiText = useApiText();
  const courseQuery = useQuery({
    queryKey: COURSE_KEY,
    queryFn: getMyCourseComments,
  });
  const blogQuery = useQuery({
    queryKey: BLOG_KEY,
    queryFn: getMyBlogComments,
  });

  const courseComments = courseQuery.data || [];
  const blogComments = blogQuery.data || [];
  const allComments = [...courseComments, ...blogComments];
  const isLoading = courseQuery.isLoading || blogQuery.isLoading;

  const courseActions = useCommentActions(null, null, COURSE_KEY);
  const blogActions = useCommentActionBlog(null, null, BLOG_KEY);

  const isReacting =
    courseActions.like.isPending ||
    courseActions.dislike.isPending ||
    blogActions.like.isPending;

  const handleReaction = (comment, type) => {
    if (isReacting) return;

    if (comment.type === "course") {
      (type === "like" ? courseActions.like : courseActions.dislike).mutate(
        comment.id,
      );
      return;
    }

    if (type !== "like") return;

    blogActions.like.mutate({
      commentId: comment.id,
      wasLiked: comment.currentUserIsLike,
      commentLikeId: comment.currentUserLikeId,
    });
  };

  return (
    <>
      <div className="flex max-h-[500px] w-full min-w-0 flex-col self-start overflow-hidden rounded-[24px] bg-bg-light p-4 text-start md:p-6">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-text-dark">
            {" "}
            {t(" نظرات شما ")}{" "}
          </h3>
          <button
            type="button"
            onClick={() => !isLoading && setIsModalOpen(true)}
            disabled={isLoading}
            className={`flex shrink-0 flex-row-reverse items-center gap-1 text-xs font-medium transition-colors ${
              isLoading
                ? "cursor-not-allowed text-gray-400"
                : "text-primary hover:text-primary-hover"
            }`}
          >
            <img
              src={arrowLeftIcon}
              alt=""
              className="h-3 w-3 ltr:-scale-x-100"
            />
            {t("مشاهده بیشتر")}
          </button>
        </div>
        <div className="mb-5 flex items-center justify-center">
          <div className="h-[1px] flex-1 bg-border"></div>
          <span className="px-3 text-xs font-medium text-text-muted">
            {t("دوره‌ها ({courses}) و بلاگ‌ها ({blogs})", {
              courses: formatNumber(courseComments.length),
              blogs: formatNumber(blogComments.length),
            })}
          </span>
          <div className="h-[1px] flex-1 bg-border"></div>
        </div>
        <div className="flex min-h-0 flex-col gap-5 overflow-y-auto pe-2">
          {isLoading ? (
            Array.from({ length: 2 }).map((_, index) => (
              <div
                key={`skeleton-${index}`}
                className={`relative flex flex-col gap-3 ${
                   index % 2 === 0 ? "border-s-[3px] border-primary ps-3" : ""
                }`}
              >
                <div className="flex items-center justify-start gap-3">
                  <Skeleton className="h-10 w-10 shrink-0 rounded-full">
                    <div className="h-10 w-10 rounded-full bg-default-200"></div>
                  </Skeleton>
                  <div className="flex w-full flex-col gap-1 text-start">
                    <Skeleton className="h-3 w-24 rounded-lg">
                      <div className="h-3 w-full rounded-lg bg-default-200"></div>
                    </Skeleton>
                    <Skeleton className="h-2 w-16 rounded-lg">
                      <div className="h-2 w-full rounded-lg bg-default-200"></div>
                    </Skeleton>
                  </div>
                </div>

                <Skeleton className="mt-1 h-4 w-1/2 rounded-lg">
                  <div className="h-4 w-full rounded-lg bg-default-200"></div>
                </Skeleton>

                <div className="flex flex-col gap-2">
                  <Skeleton className="h-3 w-full rounded-lg">
                    <div className="h-3 w-full rounded-lg bg-default-200"></div>
                  </Skeleton>
                  <Skeleton className="h-3 w-[90%] rounded-lg">
                    <div className="h-3 w-full rounded-lg bg-default-200"></div>
                  </Skeleton>
                </div>
              </div>
            ))
          ) : allComments.length === 0 ? (
            <div className="flex flex-1 items-center justify-center py-6 text-center text-xs text-text-muted">
              {t("هنوز نظری ثبت نکرده‌اید.")}
            </div>
          ) : (
            allComments.map((comment, idx) => {
              const isCourse = comment.type === "course";
              return (
                <div
                  key={comment.id || idx}
                  className={`relative flex flex-col gap-2 ${
                    idx % 2 === 0 ? "border-s-[3px] border-primary ps-3" : "ps-4"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={comment.avatar}
                      alt={t(comment.author)}
                      className="h-10 w-10 shrink-0 rounded-full object-cover shadow-sm"
                    />
                    <div className="flex min-w-0 flex-1 flex-col text-start">
                      <span className="truncate text-sm font-bold text-text-dark">
                        {t(comment.author)}
                      </span>
                      <span className="text-[10px] font-medium text-text-muted">
                        {formatDate(comment.date)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        isCourse
                          ? "bg-blue-100 text-blue-700"
                          : "bg-purple-100 text-purple-700"
                      }`}
                    >
                      {isCourse ? t("دوره") : t("بلاگ")}
                    </span>
                    <span className="max-w-[150px] truncate text-[11px] font-medium text-primary">
                      {apiText(comment.targetTitle)}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                        comment.accepted
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {comment.accepted ? t("تایید شده") : t("در انتظار تایید")}
                    </span>
                  </div>

                  <h4 className="break-words text-sm font-bold text-text-dark">
                    {apiText(comment.title)}
                  </h4>
                  <p className="line-clamp-3 break-words text-start text-xs font-medium leading-6 text-text-muted">
                    {apiText(comment.content)}
                  </p>

                  {idx === 0 && (
                    <div className="flex items-center justify-end gap-3">
                      <div className="flex flex-row items-center gap-2">
                        <Button
                          circle
                          color={
                            comment.currentUserIsLike
                              ? "bg-primary"
                              : "bg-bg-main"
                          }
                          icon={
                            comment.currentUserIsLike ? whiteLike : blackLike
                          }
                          customStyle="w-8 h-8"
                          disabled={isReacting}
                          onClick={() => handleReaction(comment, "like")}
                        />
                        <span className="text-base font-medium text-text-dark">
                          {formatNumber(comment.likeCount)}
                        </span>
                      </div>

                      {isCourse && (
                        <div className="flex flex-row items-center gap-2">
                          <Button
                            circle
                            color={
                              comment.currentUserIsDissLike
                                ? "bg-primary"
                                : "bg-bg-main"
                            }
                            icon={
                              comment.currentUserIsDissLike
                                ? whiteDislike
                                : blackDislike
                            }
                            customStyle="w-8 h-8"
                            disabled={isReacting}
                            onClick={() => handleReaction(comment, "dislike")}
                          />
                          <span className="text-base font-medium text-text-dark">
                            {formatNumber(comment.disslikeCount)}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      <CommentsModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        courseComments={courseComments}
        blogComments={blogComments}
        courseActions={courseActions}
        onReaction={handleReaction}
        isReacting={isReacting}
      />
    </>
  );
}
