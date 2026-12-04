import useLocale from "../hooks/useLocale";
import TeacherPortrait from "./TeacherPortrait";
import TeacherChevron from "./TeacherChevron";

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(color:--color-primary)";

const TeacherCard = ({ teacher, onOpen, single = false }) => {
  const { t } = useLocale();

  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-label={t("مشاهدهٔ پروفایل {name}", { name: teacher.name })}
      onClick={(event) => onOpen(teacher, event.currentTarget)}
      className={`flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-3xl border border-(color:--color-border) bg-(color:--color-bg-main) text-start text-(color:--color-text-dark) transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-(color:--color-primary) hover:shadow-[0_14px_28px_#14234418] focus-visible:-translate-y-0.5 focus-visible:border-(color:--color-primary) focus-visible:shadow-[0_14px_28px_#14234418] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:focus-visible:translate-y-0 ${focusRing} ${
        single ? "min-[641px]:grid min-[641px]:min-h-[204px] min-[641px]:grid-cols-[minmax(0,.38fr)_minmax(0,.62fr)]" : ""
      }`}
    >
      <span className="grid min-h-[154px] place-items-center bg-[color:color-mix(in_srgb,var(--color-primary)_7%,var(--color-bg-field))] bg-[image:radial-gradient(ellipse_at_50%_45%,#6499ff26,transparent_70%)] p-[18px]">
        <TeacherPortrait
          name={teacher.name}
          image={teacher.image}
          size={single ? "min-[641px]:size-[126px] min-[641px]:text-[2.55rem] size-[102px] text-[2.2rem]" : "size-[102px] text-[2.2rem]"}
        />
      </span>
      <span
        className={`flex min-w-0 flex-1 flex-col gap-[7px] p-[clamp(16px,2.8vw,30px)] ${
          single ? "min-[641px]:justify-center" : ""
        }`}
      >
        <span dir="auto" className="text-[clamp(1.12rem,2vw,1.45rem)] leading-[1.6] font-bold [overflow-wrap:anywhere]">
          {teacher.name}
        </span>
        <span className="text-[.86rem] text-(color:--color-text-muted)">{t("مدرس")}</span>
        <span
          className={`mt-auto flex items-center justify-between gap-3 pt-3 text-[.84rem] font-bold text-[color:color-mix(in_srgb,var(--color-primary)_75%,var(--color-text-dark))] ${
            single ? "min-[641px]:mt-2" : ""
          }`}
        >
          <span>{t("مشاهدهٔ پروفایل")}</span>
          <TeacherChevron />
        </span>
      </span>
    </button>
  );
};

export default TeacherCard;