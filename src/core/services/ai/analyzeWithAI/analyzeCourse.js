import knowledgeBase from "../../../../app/data/knowledge.md?raw";
import { requestAI } from "../aiService";
import { courseAnalysisPrompt } from "./courseAnalysisPrompt";

const prepareCourseComments = (comments) => {
  if (!Array.isArray(comments)) return {
    totalComments: 0,
    totalLikes: 0,
    totalDislikes: 0,
    reviews: [],
  };

  const validComments = comments.filter(
    (comment) =>
      comment.accept === true &&
      (!comment.parentId || comment.parentId.trim() === ""),
  );

  const reviews = validComments
    .map((comment) => ({
      title: comment.title?.trim() || "",
      describe: comment.describe?.trim() || "",
      date: comment.insertDate,
      likes: comment.likeCount || 0,
      dislikes: comment.disslikeCount || 0,
    }))
    .filter((comment) => comment.title || comment.describe);

  return {
    totalComments: reviews.length,

    totalLikes: reviews.reduce(
      (sum, comment) => sum + comment.likes,
      0,
    ),

    totalDislikes: reviews.reduce(
      (sum, comment) => sum + comment.dislikes,
      0,
    ),

    reviews,
  };
};

export const analyzeCourseWithAI = async (course, comments) => {
  const courseInfo = {
    title: course.title,
    miniDescribe: course.miniDescribe,
    describe: course.describe,
    technologies: course.courseTech,
    teacher: course.teacherName,
    level: course.courseLevelName,
    status: course.courseStatusName,
    cost: course.cost,
    capacity: course.capacity,
    studentCount: course.studentCount,
    rating: course.courseRate,
    likes: course.likeCount,
    dislikes: course.dissLikeCount,
    startTime: course.startTime,
    endTime: course.endTime,
  };

  const preparedComments = prepareCourseComments(comments);

  const messages = [
    {
      role: "system",
    content: `${knowledgeBase}\n\n${courseAnalysisPrompt}`,

    },
    {
      role: "user",
      content: `لطفاً این دوره را با استفاده از اطلاعات رسمی و نظرات کاربران تحلیل کن.

اطلاعات رسمی دوره:
${JSON.stringify(courseInfo, null, 2)}

آمار و نظرات کاربران:
${JSON.stringify(preparedComments, null, 2)}`,
    },
  ];

  const aiResponse = await requestAI(messages, false);

  return {
    content: aiResponse.content || "تحلیلی دریافت نشد.",
    history: messages.slice(1).concat(aiResponse),
  };
};