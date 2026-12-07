import { Video, Layers, ChevronLeft } from "react-feather";
import useLocale from "../../hooks/useLocale";
import { Skeleton } from "@heroui/react";

export default function EnrolledCoursesSection({
  courses,
  isLoading,
  onSelectCourse,
}) {
  const { t } = useLocale();

  return (
    <section className="rounded-2xl border border-border bg-bg-main p-4 sm:p-5">
      <div className="mb-4 flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Layers size={18} />
        </div>
        <div>
          <h2 className="text-base font-bold text-text-dark">
            {t("دوره‌های ثبت‌نام‌شده من")}
          </h2>
          <p className="text-xs text-text-muted">
            {t("برای مشاهده جلسات هر دوره و ورود به کلاس آنلاین کلیک کنید")}
          </p>
        </div>
      </div>

{isLoading ? (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
    {Array.from({ length: 3 }).map((_, index) => (
      <div
        key={index}
        className="flex flex-col justify-between rounded-xl border border-border bg-bg-field/70 p-4"
      >
        <div>
          <Skeleton className="h-7 w-36 rounded-md" />

          <Skeleton className="mt-4 h-4 w-4/5 rounded-lg" />

          <Skeleton className="mt-3 h-3 w-2/5 rounded-lg" />
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-border/60 pt-3">
          <Skeleton className="h-3 w-24 rounded-lg" />
          <Skeleton className="h-4 w-4 rounded-md" />
        </div>
      </div>
    ))}
  </div>
) : courses.length === 0 ? (
        <p className="py-4 text-sm text-text-muted">
          {t("دوره ثبت‌نام‌شده‌ای یافت نشد.")}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <button
              key={`${course.id}-${course.courseGroupId || ""}`}
              type="button"
              onClick={() => onSelectCourse(course)}
              className="flex cursor-pointer flex-col justify-between rounded-xl border border-border bg-bg-field/70 p-4 text-start transition-all hover:border-primary hover:bg-bg-field hover:shadow-sm"
            >
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-md bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                  <Video size={13} />
                  {t("جلسات و کلاس آنلاین")}
                </span>
                <h3 className="mt-3 text-sm font-bold text-text-dark">
                  {course.title}
                </h3>
                {course.teacherName && (
                  <p className="mt-1 text-xs text-text-muted">
                    {t("مدرس")}: {course.teacherName}
                  </p>
                )}
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-2.5 text-xs font-medium text-primary">
                <span>{t("مشاهده جلسات")}</span>
                <ChevronLeft size={14} />
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
