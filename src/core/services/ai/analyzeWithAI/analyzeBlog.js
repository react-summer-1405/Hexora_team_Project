
import { requestAI } from "../aiService";
import { blogAnalysisPrompt } from "./blogAnalysisPrompt";

const extractEditorText = (describe) => {
  if (!describe) return "";

  try {
    const editorData =
      typeof describe === "string"
        ? JSON.parse(describe)
        : describe;

    if (!Array.isArray(editorData?.blocks)) {
      return "";
    }

    return editorData.blocks
      .map((block) => {
        const data = block.data || {};

        switch (block.type) {
          case "header":
          case "paragraph":
            return data.text || "";

          case "list":
            return (data.items || [])
              .map((item) =>
                typeof item === "string"
                  ? item
                  : item.content || ""
              )
              .filter(Boolean)
              .join("\n");

          case "quote":
            return [data.text, data.caption]
              .filter(Boolean)
              .join("\n");

          default:
            return "";
        }
      })
      .filter(Boolean)
      .join("\n\n");
  } catch (error) {
    console.error("Blog content parsing error:", error);
    return typeof describe === "string" ? describe : "";
  }
};

const prepareBlogComments = (comments = []) => {
  if (!Array.isArray(comments)) return [];

  return comments.map((comment) => ({
    title: comment.title || "",
    describe: comment.describe || "",
    insertDate: comment.inserDate || "",
  }));
};

export const analyzeBlogWithAI = async (blog) => {
  const articleContent = extractEditorText(blog.describe);

  const comments = prepareBlogComments(blog.newsComment);

  const blogInfo = {
    title: blog.title || "",
    miniDescribe: blog.miniDescribe || "",
    content: articleContent,
    categoryId: blog.newsCatregoryId || "",
    publishDate: blog.insertDate || "",
    updateDate: blog.updateDate || "",
    rating: {
      average: blog.newsRate?.avg ?? null,
      count: blog.newsRate?.count ?? 0,
    },
    commentsCount: comments.length,
    comments,
  };

  const messages = [
    {
      role: "system",
          content: blogAnalysisPrompt,
    },
    {
      role: "user",
      content: `
اطلاعات رسمی مقاله و نظرات کاربران را بررسی کن و گزارش تحلیلی ارائه بده.

اطلاعات مقاله:
${JSON.stringify(blogInfo, null, 2)}
      `,
    },
  ];

  const aiResponse = await requestAI(messages, false);

  return {
    content: aiResponse.content || "تحلیلی دریافت نشد.",
    history: messages.slice(1).concat(aiResponse),
  };
};
