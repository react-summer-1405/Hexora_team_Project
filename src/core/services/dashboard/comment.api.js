import Api_client from "../../interceptor/interceptor";
import accountIcon from "../../../assets/icons/account.svg";

const normalizeComment = (item, type) => {
  const rawDate = item.insertDate || item.inserDate;

  return {
    id: item.id || item.commentId,
    type,
    targetId: item.courseId || item.newsId || "",
    targetTitle: item.courseTitle || (type === "course" ? "دوره" : "بلاگ و خبر"),
    author: item.author || "شما",
    date: rawDate || "",
    title: item.title || "بدون عنوان",
    content: item.describe || "",
    accepted: Boolean(item.accept),
    avatar: item.pictureAddress || accountIcon,
    likeCount: Number(item.likeCount ?? 0),
    disslikeCount: Number(item.disslikeCount ?? 0),
    currentUserIsLike: Boolean(item.currentUserIsLike),
    currentUserIsDissLike: Boolean(item.currentUserIsDissLike),
    currentUserLikeId: item.currentUserLikeId ?? null,
  };
};

export const getMyCourseComments = async () => {
  const response = await Api_client.get("/SharePanel/GetMyCoursesComments");
  return (response.data?.myCommentsDtos || []).map((item) =>
    normalizeComment(item, "course"),
  );
};

export const getMyBlogComments = async () => {
  const response = await Api_client.get("/SharePanel/GetMyNewsComments");
  return (response.data?.myNewsCommetDtos || []).map((item) =>
    normalizeComment(item, "blog"),
  );
};

