import { useState } from "react";
import { Skeleton } from "@heroui/react";
import useLocale, { useApiQuery } from "../Components/hooks/useLocale";
import TeacherCard from "../Components/teachers/TeacherCard";
import TeacherDetailsModal from "../Components/teachers/TeacherDetailsModal";
import { getTeachers } from "../core/services/courses/getFilterdData";
import { readTeacherDirectory } from "../core/utils/teacherDirectory";
import TeacherCardSkeleton from "../Components/teachers/TeacherCardSkeleton";

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--color-primary)";
const gridClass = "grid grid-cols-[repeat(auto-fit,minmax(min(100%,244px),1fr))] gap-[clamp(12px,2vw,22px)]";
const feedbackClass = "mt-[22px] rounded-[20px] border border-(color:--color-border) bg-(color:--color-bg-main) px-[clamp(14px,3.4vw,28px)] py-[22px] leading-[1.8] text-(color:--color-text-muted)";

const TeachersPage = () => {
  const { t, formatNumber } = useLocale();
  const [selected, setSelected] = useState(null);
  const { data: teachers = [], isPending, isError, isFetching, refetch } = useApiQuery({
    queryKey: ["allTeachers"],
    queryFn: getTeachers,
    select: readTeacherDirectory,
    staleTime: 60 * 60 * 1000,
  });

  return (
    <div className="mx-auto w-full max-w-[1160px] p-[clamp(14px,2.8vw,34px)] text-start text-(color:--color-text-dark)">
      <div className="relative isolate overflow-hidden rounded-[clamp(20px,3vw,32px)] bg-[linear-gradient(120deg,#121b2f,#233d68)] p-[clamp(28px,5.6vw,68px)] text-[#fcfcff] before:absolute before:-end-[7%] before:-top-[42%] before:-z-1 before:aspect-square before:w-[min(68%,520px)] before:rounded-full before:border before:border-[#9abfff45] before:shadow-[inset_0_0_80px_#467df342,0_0_85px_#317aff32] before:content-['']">
        <h1 className="text-[clamp(2rem,4.65vw,4rem)] leading-[1.24] font-extrabold [overflow-wrap:anywhere]">
          {t("اساتید آکادمی بحرالعلوم ")}
        </h1>
        <div className="mt-3.5 max-w-[46ch] text-[clamp(.9rem,1.6vw,1.1rem)] leading-[1.85] text-[#d7e3fa]">
          {t("با استاد های ما آشنا شوید و دوره‌های هرکدام را ببینید ")}
        </div>
      </div>

      {teachers.length > 0 ? (
        <>
          <div className="mt-[clamp(25px,4vw,44px)] mb-3 text-[.9rem] font-bold text-(color:--color-text-muted)">
            {t(teachers.length === 1 ? "یک مدرس" : "{count} مدرس", { count: formatNumber(teachers.length) })}
          </div>
          <div role="list" aria-label={t("اساتید")} className={gridClass}>
            {teachers.map((teacher) => (
              <div role="listitem" key={teacher.id} className="min-w-0">
                <TeacherCard
                  teacher={teacher}
                  single={teachers.length === 1}
                  onOpen={(profile, trigger) => setSelected({ teacher: profile, trigger })}
                />
              </div>
            ))}
          </div>
        </>
      ) : isError ? (
        <div role="alert" className={feedbackClass}>
          <div>{t("دریافت فهرست اساتید با مشکل مواجه شد")}</div>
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
        <div aria-busy="true" aria-live="polite">
          <span className="sr-only">{t("در حال بارگذاری")}</span>

          <div aria-hidden="true" className="mt-[clamp(25px,4vw,44px)] mb-3">
            <Skeleton className="h-4 w-20 rounded-lg" />
          </div>

          <div className={gridClass}>
            {[1].map((item) => (
              <div key={item} className="min-w-0">
                <TeacherCardSkeleton />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div role="status" className={feedbackClass}>
          {t("هنوز استادی در فهرست ثبت نشده است")}
        </div>
      )}

      {selected && (
        <TeacherDetailsModal
          teacher={teachers.find(({ id }) => id === selected.teacher.id) ?? selected.teacher}
          trigger={selected.trigger}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
};

export default TeachersPage;