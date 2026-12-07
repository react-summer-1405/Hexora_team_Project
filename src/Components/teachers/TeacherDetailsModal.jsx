import { useId, useRef } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import closeIcon from "../../assets/icons/cancel-01.svg";
import bookIcon from "../../assets/icons/details/book.svg";
import getTeacherDetails from "../../core/services/teachers/getTeacherDetails";
import useLocale, { useApiText, useLocalizedApiData } from "../hooks/useLocale";
import TeacherMedia from "./TeacherMedia";
import TeacherPortrait from "./TeacherPortrait";
import TeacherChevron from "./TeacherChevron";
import TeacherCourseSkeleton from "./TeacherCourseSkeleton";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--color-primary)";
const listPadding =
  "px-[clamp(14px,3.4vw,28px)] pt-[3px] pb-[max(16px,env(safe-area-inset-bottom))]";
const feedbackClass =
  "px-[clamp(14px,3.4vw,28px)] py-[22px] leading-[1.8] text-(color:--color-text-muted)";
const skeletonCourses = [0, 1, 2];

const canAnimate = () =>
  window.matchMedia("(prefers-reduced-motion: no-preference)").matches;

const TeacherDetailsModal = ({ teacher, trigger, onClose }) => {
  const { t, formatNumber } = useLocale();
  const apiText = useApiText();
  const navigate = useNavigate();
  const titleId = useId();
  const coursesId = useId();
  const dialogRef = useRef(null);
  const backdropRef = useRef(null);
  const panelRef = useRef(null);
  const closeRef = useRef(null);
  const courseListRef = useRef(null);
  const entryMotion = useRef(null);
  const leaving = useRef(false);
  const restoreFocus = useRef(true);
  const { data, isPending, isError, isFetching, refetch } = useQuery({
    queryKey: ["teacherDetails", teacher.id],
    queryFn: ({ signal }) => getTeacherDetails(teacher.id, signal),
    staleTime: 5 * 60 * 1000,
  });

  const profileName = data?.name || teacher.name;
  const courses = useLocalizedApiData(data?.courses);
  const count = data?.courses.length;
  const linkedin = data?.linkedin ?? teacher.linkedin;

  const { contextSafe } = useGSAP(
    () => {
      const dialog = dialogRef.current;
      const body = document.body;
      const previousOverflow = body.style.overflow;

      dialog.showModal();
      body.style.overflow = "hidden";
      closeRef.current?.focus({ preventScroll: true });

      if (canAnimate()) {
        entryMotion.current = gsap
          .timeline()
          .fromTo(
            backdropRef.current,
            { opacity: 0 },
            { opacity: 1, duration: 0.26, ease: "power1.out" },
            0,
          )
          .fromTo(
            panelRef.current,
            { opacity: 0.4, y: 30, scale: 0.985 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.42,
              ease: "power3.out",
              clearProps: "transform,opacity",
            },
            0,
          );
      }

      return () => {
        if (dialog.open) dialog.close();
        body.style.overflow = previousOverflow;
        if (restoreFocus.current && trigger?.isConnected)
          trigger.focus({ preventScroll: true });
      };
    },
    { scope: dialogRef },
  );

  useGSAP(
    () => {
      if (!courseListRef.current || leaving.current || !canAnimate()) return;

      gsap.fromTo(
        Array.from(courseListRef.current.children).slice(0, 6),
        { opacity: 0.5, y: 8 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.035,
          duration: 0.3,
          ease: "power2.out",
          clearProps: "transform,opacity",
        },
      );
    },
    { scope: dialogRef, dependencies: [data], revertOnUpdate: true },
  );

  const dismiss = (courseId) => {
    if (leaving.current) return;

    leaving.current = true;
    restoreFocus.current = courseId == null;

    const finish = () => {
      dialogRef.current?.close();
      onClose();
      if (courseId != null) navigate(`/courses/${courseId}`);
    };

    if (!canAnimate()) {
      finish();
      return;
    }

    entryMotion.current?.kill();
    const playExit = contextSafe(() => {
      gsap
        .timeline({ onComplete: finish })
        .to(
          panelRef.current,
          {
            opacity: 0,
            y: 22,
            scale: 0.985,
            duration: 0.22,
            ease: "power2.in",
          },
          0,
        )
        .to(
          backdropRef.current,
          { opacity: 0, duration: 0.22, ease: "power1.in" },
          0,
        );
    });
    playExit();
  };

  return createPortal(
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        dismiss();
      }}
      onClick={(event) => {
        if (
          event.target === event.currentTarget ||
          event.target === backdropRef.current
        )
          dismiss();
      }}
      className="fixed inset-0 m-0 size-full max-h-none max-w-none overflow-hidden overscroll-contain border-0 bg-transparent p-4 text-start text-(color:--color-text-dark) backdrop:bg-transparent open:grid open:place-items-center max-[560px]:p-0 max-[560px]:open:items-end"
    >
      <div
        className="absolute inset-0 bg-[#080f207f] backdrop-blur-[7px]"
        ref={backdropRef}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        className="relative grid max-h-[min(88dvh,780px)] w-[min(100%,708px)] grid-rows-[auto_minmax(0,1fr)] overflow-hidden rounded-[28px] border border-(color:--color-border) bg-(color:--color-bg-main) shadow-[0_28px_80px_#05091245] max-[560px]:max-h-[92dvh] max-[560px]:w-full max-[560px]:rounded-t-[22px] max-[560px]:rounded-b-none"
      >
        <div className="relative border-b border-(color:--color-border) bg-[color:color-mix(in_srgb,var(--color-primary)_7%,var(--color-bg-main))] p-[clamp(17px,3.8vw,30px)] pe-[65px]">
          <button
            type="button"
            ref={closeRef}
            onClick={() => dismiss()}
            aria-label={t("بستن")}
            className={`absolute end-[13px] top-[13px] grid size-11 cursor-pointer place-items-center rounded-full border border-(color:--color-border) bg-(color:--color-bg-main) hover:border-(color:--color-primary) hover:bg-(color:--color-bg-field) ${focusRing}`}
          >
            <img
              className="size-[18px] dark:invert"
              src={closeIcon}
              alt=""
              aria-hidden="true"
            />
          </button>
          <div className="flex items-center gap-[clamp(10px,2vw,20px)]">
            <TeacherPortrait
              name={profileName}
              image={data?.image ?? teacher.image}
              size="size-[clamp(58px,10vw,86px)] text-[clamp(1.2rem,3.2vw,1.8rem)]"
            />
            <div className="min-w-0 [overflow-wrap:anywhere]">
              <h2
                id={titleId}
                className="text-[clamp(1.15rem,3vw,1.75rem)] leading-[1.45] font-extrabold"
              >
                <span dir="auto">{profileName}</span>
              </h2>
              <div className="mt-[5px] text-[.87rem] text-(color:--color-text-muted)">
                {data?.department ? (
                  <span dir="auto">{apiText(data.department)}</span>
                ) : (
                  t("مدرس")
                )}
              </div>
              {linkedin && (
                <a
                  href={linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`mt-[7px] inline-block text-[.8rem] font-bold text-[color:color-mix(in_srgb,var(--color-primary)_75%,var(--color-text-dark))] underline underline-offset-[3px] ${focusRing}`}
                >
                  LinkedIn
                </a>
              )}
            </div>
          </div>
        </div>

        <div
          className="flex min-h-0 flex-col overflow-hidden"
          aria-labelledby={coursesId}
          role="region"
        >
          <div className="flex flex-none flex-wrap items-center justify-between gap-x-3 gap-y-[3px] px-[clamp(14px,3.4vw,28px)] pt-[15px] pb-3">
            <h3 id={coursesId} className="text-base font-extrabold">
              {t("دوره‌های استاد")}
            </h3>
            {count !== undefined && (
              <span className="text-[.82rem] text-(color:--color-text-muted)">
                {t(count === 1 ? "یک دوره" : "{count} دوره", {
                  count: formatNumber(count),
                })}
              </span>
            )}
          </div>

          {data?.courses.length > 0 ? (
            <div
              role="list"
              ref={courseListRef}
              className={`grid min-h-0 content-start gap-2 overflow-y-auto overscroll-contain ${listPadding}`}
            >
              {courses.map((course) => (
                <div role="listitem" key={course.id}>
                  <button
                    type="button"
                    onClick={() => dismiss(course.id)}
                    className={`flex min-h-16 w-full cursor-pointer items-center gap-[clamp(8px,2vw,14px)] rounded-[15px] border border-(color:--color-border) bg-(color:--color-bg-main) p-[clamp(7px,1.7vw,12px)] text-start text-(color:--color-text-dark) transition-[background-color,border-color] duration-200 hover:border-(color:--color-primary) hover:bg-[color:color-mix(in_srgb,var(--color-primary)_5%,var(--color-bg-main))] focus-visible:border-(color:--color-primary) focus-visible:bg-[color:color-mix(in_srgb,var(--color-primary)_5%,var(--color-bg-main))] motion-reduce:transition-none ${focusRing}`}
                  >
                    <TeacherMedia
                      src={course.image}
                      className="aspect-square w-[clamp(36px,7vw,54px)] shrink-0 rounded-[10px] bg-(color:--color-bg-field)"
                      fallback={
                        <img
                          className="size-[19px] object-contain dark:invert"
                          src={bookIcon}
                          alt=""
                        />
                      }
                    />
                    <span className="grid min-w-0 flex-1 gap-0.5">
                      <span
                        dir="auto"
                        className="text-[clamp(.79rem,2vw,.98rem)] leading-[1.55] font-bold [overflow-wrap:anywhere]"
                      >
                        {course.title}
                      </span>
                      {course.description && (
                        <span
                          dir="auto"
                          className="line-clamp-2 text-[.76rem] leading-[1.45] text-(color:--color-text-muted) [overflow-wrap:anywhere]"
                        >
                          {course.description}
                        </span>
                      )}
                    </span>
                    <TeacherChevron className="size-[clamp(25px,7vw,34px)]" />
                  </button>
                </div>
              ))}
            </div>
          ) : isError && !data ? (
            <div role="alert" className={feedbackClass}>
              <div>{t("دریافت اطلاعات استاد با مشکل مواجه شد")}</div>
              <button
                type="button"
                disabled={isFetching}
                onClick={() => refetch()}
                className={`mt-3 min-h-11 cursor-pointer rounded-xl border border-(color:--color-border) bg-(color:--color-bg-field) px-4 py-[9px] text-(color:--color-text-dark) disabled:cursor-wait disabled:opacity-[.63] ${focusRing}`}
              >
                {t(isFetching ? "در حال بارگذاری" : "تلاش دوباره")}
              </button>
            </div>
          ) : isPending ? (
            <div
              aria-busy="true"
              aria-live="polite"
              className={`grid min-h-0 content-start gap-2 overflow-hidden ${listPadding}`}
            >
              <span className="sr-only">{t("در حال بارگذاری")}</span>
              {skeletonCourses.map((item) => (
                <TeacherCourseSkeleton key={item} />
              ))}
            </div>
          ) : (
            <div role="status" className={feedbackClass}>
              {t("هنوز دوره‌ای برای این استاد ثبت نشده است")}
            </div>
          )}
        </div>
      </div>
    </dialog>,
    document.body,
  );
};

export default TeacherDetailsModal;
