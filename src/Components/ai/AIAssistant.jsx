import { useState, useEffect, useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";

import { Formik, Form, Field } from "formik";
import Button from "../common/Button";

import {
  X,
  MessageCircle,
  MessageSquare,
  User,
  Loader,
  Mic,
  Pause,
  Send,
} from "react-feather";

import { sendAIMessage } from "../../core/services/ai/aiService";
import useVoiceInput from "./hooks/useVoiceInput";
import { Skeleton } from "@heroui/react";
import { useNavigate } from "react-router-dom";
import { routes } from "./constant";
import toast from "react-hot-toast";
import getCoursesByPagination from "../../core/services/courses/getCoursesByPagination";
import MarkDownContent from "./components/MarkDownContent";
import getBlogsByPagination from "../../core/services/blogs/getBlogsByPagination";
import { useDispatch, useSelector } from "react-redux";

import {
  openAssistant,
  closeAssistant,
  addMessage,
  setHistory,
} from "../../Components/features/aiAssistant/aiAssistantSlice";
import useLocale from "../hooks/useLocale";
const AIAssistant = () => {
  const navigate = useNavigate();

  const { t } = useLocale();
  const dispatch = useDispatch();

  const { isOpen, messages, history } = useSelector(
    (state) => state.aiAssistant,
  );

  const [loading, setLoading] = useState(false);

  const containerRef = useRef(null);
  const chatRef = useRef(null);
  const messagesRef = useRef(null);
  const isFirstRender = useRef(true);
  const messagesContainerRef = useRef(null);

  const { isListening, isTranscribing, handleVoiceInput } = useVoiceInput();

  const [isHovered, setIsHovered] = useState(false);
  const [isDimmed, setIsDimmed] = useState(false);
  const dimTimer = useRef(null);

  const handleMouseEnter = () => {
    clearTimeout(dimTimer.current);
    setIsHovered(true);
    setIsDimmed(false);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);

    dimTimer.current = setTimeout(() => {
      setIsDimmed(true);
    }, 2000);
  };

  useEffect(() => {
    return () => clearTimeout(dimTimer.current);
  }, []);

  useGSAP(() => {
    gsap.fromTo(
      messagesRef.current,
      {
        opacity: 0,
        y: 15,
      },
      {
        opacity: 1,
        y: 0,
        duration: 0.5,
        ease: "power2.out",
      },
    );
  });

  useGSAP(
    () => {
      gsap.to(chatRef.current, {
        xPercent: isOpen ? 0 : 100,
        autoAlpha: isOpen ? 1 : 0,
        duration: isFirstRender.current ? 0 : 0.45,
        ease: "power3.out",
      });

      isFirstRender.current = false;
    },
    {
      scope: containerRef,
      dependencies: [isOpen],
    },
  );

  useEffect(() => {
    if (messagesRef.current) {
      messagesRef.current.scrollTo({
        top: messagesRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages, loading]);

  const handleSubmit = async (values, helpers) => {
    const message = values.message.trim();

    if (!message || loading) return;

    setLoading(true);

    dispatch(
      addMessage({
        role: "user",
        content: message,
      }),
    );

    try {
      const result = await sendAIMessage(message, history, executeAITool);

      dispatch(
        addMessage({
          role: "assistant",
          content: result.content,
        }),
      );

      dispatch(setHistory(result.history));

      helpers.resetForm();
    } catch (error) {
      console.error("AI Error:", error);

      dispatch(
        addMessage({
          role: "assistant",
          content:
            "متأسفانه مشکلی در اجرای درخواست پیش اومد. لطفاً دوباره تلاش کن.",
        }),
      );
    } finally {
      setLoading(false);
    }
  };

  const executeAITool = async (toolName, args) => {
    console.log("EXECUTE AI TOOL:", toolName, args);

    if (toolName === "navigate") {
      const routeHandler = routes[args.page];

      if (!routeHandler) {
        toast.error("صفحه موردنظر مجاز نیست.");
        throw new Error("Invalid page");
      }
      if (["courseDetail", "blogDetail"].includes(args.page) && !args.id) {
        toast.error("برای ورود به صفحه جزئیات، شناسه موردنظر لازم است.");
        throw new Error("Missing course or blog ID");
      }

      const path = routeHandler(args.id);

      navigate(path);

      return {
        success: true,
        message: `Navigation to ${args.page} completed.`,
        path,
      };
    }

    if (toolName === "searchCourses") {
      console.log("SEARCH TERM:", args.searchTerm);

      const response = await getCoursesByPagination({
        PageNumber: 1,
        RowsOfPage: 1000,
        Query: args.searchTerm,
      });

      console.log("COURSES API RESPONSE:", response);

      return {
        totalCount: response.totalCount,
        courses: response.courseFilterDtos.map((course) => ({
          id: course.courseId,
          title: course.title,
          description: course.miniDescribe,
          price: course.cost,
          teacher: course.teacherName,
          level: course.levelName,
          status: course.statusName,
          capacity: course.capacity,
          registrants: course.currentRegistrants,
          technologies: course.technologyList,
        })),
      };
    }

    if (toolName === "searchBlogs") {
      console.log("BLOG SEARCH TERM:", args.searchTerm);

      const response = await getBlogsByPagination({
        PageNumber: 1,
        RowsOfPage: 1000,
        Query: args.searchTerm,
      });

      console.log("BLOG API RESPONSE:", response);

      return {
        totalCount: response.totalCount,
        blogs: response.news.map((blog) => ({
          id: blog.id,
          title: blog.title,
          description: blog.miniDescribe,
          keywords: blog.keyword,
          category: blog.newsCatregoryName,
          publishDate: blog.insertDate,
          views: blog.currentView,
        })),
      };
    }

    throw new Error("ابزار ناشناخته است.");
  };

  return (
    <Formik
      initialValues={{
        message: "",
      }}
      onSubmit={handleSubmit}
    >
      {({ values, setFieldValue }) => (
        <div
          ref={containerRef}
          dir="rtl"
          className="fixed bottom-6 right-6 z-50"
        >
          {!isOpen && (
            <button
              type="button"
              onClick={() => dispatch(openAssistant())}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
              className={`fixed bottom-6 right-6 z-50 flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-primary text-white transition-all duration-500 ${
                isHovered
                  ? "opacity-100 hover:shadow-primary-hover"
                  : isDimmed
                    ? "opacity-50 shadow-lg"
                    : "opacity-100 shadow-lg"
              }`}
            >
              <MessageCircle size={26} />
            </button>
          )}

          <div
            ref={chatRef}
            className="invisible fixed right-0 top-0 z-50 flex h-dvh w-[420px] max-w-full flex-col overflow-hidden border-l border-border bg-bg-main shadow-2xl"
          >
            <div className="flex items-center justify-between bg-primary px-4 py-4 text-white">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/20">
                  <MessageSquare size={25} />
                </div>

                <div>
                  <h3 className="font-bold">{t(" دستیار هوشمند هگزوریکس")}</h3>

                  <div className="mt-1 flex items-center gap-2 text-xs text-blue-100">
                    <span className="h-2 w-2 rounded-full bg-green-400" />
                    {t("آماده پاسخگویی")}{" "}
                  </div>
                </div>
              </div>

              <Button
                type="button"
                onClick={() => dispatch(closeAssistant())}
                customStyle="rounded-full cursor-pointer p-2 transition hover:bg-white/20"
                content={<X size={21} />}
              />
            </div>

            <div
              ref={messagesRef}
              className="flex-1 space-y-4 overflow-y-auto bg-bg-light p-4"
            >
              <div ref={messagesContainerRef} className="space-y-4 text-right">
                {messages.map((item, index) => (
                  <div
                    key={index}
                    className={`flex items-end gap-2 ${
                      item.role === "user" ? "justify-start" : "justify-end"
                    }`}
                  >
                    {item.role === "user" && (
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-bg-field text-text-muted">
                        <User size={17} />
                      </div>
                    )}
                    <div
                      className={`max-w-[80%] whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm leading-7 ${
                        item.role === "user"
                          ? "rounded-br-sm bg-primary text-white"
                          : "assistant-text rounded-bl-sm border border-border bg-bg-main text-text-dark"
                      }`}
                    >
                      <MarkDownContent item={item} />
                    </div>

                    {item.role === "assistant" && (
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                        <MessageSquare size={17} />
                      </div>
                    )}
                  </div>
                ))}

                {loading && (
                  <div className="flex items-end justify-end gap-2">
                    <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm border border-border bg-bg-main px-4 py-3">
                      <div className="flex flex-col gap-2">
                        <Skeleton className="h-2 w-24 rounded-full" />
                        <Skeleton className="h-2 w-32 rounded-full" />
                        <Skeleton className="h-2 w-16 rounded-full" />
                      </div>
                    </div>

                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white">
                      <MessageSquare size={17} />
                    </div>
                  </div>
                )}
              </div>
            </div>

            <Form className="border-t border-border bg-bg-main p-3">
              <div className="flex items-center gap-2 rounded-xl border border-border bg-bg-field p-2 transition focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10">
                <Button
                  circle
                  type="button"
                  onClick={() =>
                    handleVoiceInput(setFieldValue, values.message)
                  }
                  disabled={loading || isTranscribing}
                  customStyle=" h-9 w-9 shrink-0"
                  color="bg-primary"
                  content={
                    isTranscribing ? (
                      <Loader size={19} className="animate-spin" />
                    ) : isListening ? (
                      <Pause size={19} />
                    ) : (
                      <Mic size={19} />
                    )
                  }
                />

                <div className="relative flex-1">
                  <Field
                    type="text"
                    name="message"
                    placeholder={isListening ? "" : t("پیامت رو بنویس...")}
                    disabled={loading || isListening}
                    className={`min-w-0 w-full bg-transparent text-sm text-text-dark outline-none placeholder:text-text-muted ${
                      isListening ? "opacity-0" : ""
                    }`}
                  />
                  {isListening && (
                    <div className="absolute inset-0 flex items-center justify-center gap-1 pointer-events-none">
                      {[
                        6, 10, 16, 22, 14, 28, 18, 32, 20, 12, 26, 34, 18, 10,
                        24, 30, 16, 8, 22, 28, 14, 20, 32, 12, 18, 26, 10, 16,
                        24, 8,
                      ].map((height, index) => (
                        <span
                          key={index}
                          className="w-1 rounded-full bg-primary animate-voice-wave"
                          style={{
                            height: `${height}px`,
                            animationDelay: `${index * 70}ms`,
                          }}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {!isListening && !isTranscribing && (
                  <button
                    type="submit"
                    disabled={loading || !values.message.trim()}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Send size={18} />
                  </button>
                )}
              </div>

              <p className="pt-2 text-center text-[10px] text-text-muted">
                {t(
                  " پاسخ‌های دستیار هوشمند ممکن است نیازمند بررسی باشند.",
                )}{" "}
              </p>
            </Form>
          </div>
        </div>
      )}
    </Formik>
  );
};

export default AIAssistant;
