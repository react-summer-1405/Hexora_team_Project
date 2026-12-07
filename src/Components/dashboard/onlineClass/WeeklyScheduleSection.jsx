import {
  Calendar,
  Clock,
  Play,
  ChevronRight,
  ChevronLeft,
} from "react-feather";
import useLocale from "../../hooks/useLocale";

export default function WeeklyScheduleSection({
  weekDays,
  weekRangeLabel,
  weekOffset,
  onPrevWeek,
  onResetWeek,
  onNextWeek,
  sessionsByDate,
  isLoading,
  onJoinSession,
}) {
  const { t } = useLocale();

  return (
    <section className="rounded-2xl border border-border bg-bg-main p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Calendar size={18} />
          </div>
          <div>
            <h2 className="text-base font-bold text-text-dark">
              {t("برنامه کلاس‌های هفته")}
            </h2>
            {weekRangeLabel && (
              <p className="text-xs text-text-muted">{weekRangeLabel}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 rounded-xl border border-border bg-bg-field p-1">
          <button
            type="button"
            onClick={onPrevWeek}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-text-dark transition-colors hover:bg-bg-main"
            title={t("هفته قبل")}
          >
            <ChevronRight size={14} />
            <span>{t("هفته قبل")}</span>
          </button>

          <button
            type="button"
            onClick={onResetWeek}
            className={`cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              weekOffset === 0
                ? "bg-primary text-white"
                : "text-text-dark hover:bg-bg-main"
            }`}
          >
            {t("امروز")}
          </button>

          <button
            type="button"
            onClick={onNextWeek}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-text-dark transition-colors hover:bg-bg-main"
            title={t("هفته بعد")}
          >
            <span>{t("هفته بعد")}</span>
            <ChevronLeft size={14} />
          </button>
        </div>
      </div>

      {isLoading ? (
        <p className="py-6 text-sm text-text-muted">
          {t("در حال بارگذاری برنامه هفتگی...")}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-7">
          {weekDays.map((day) => {
            const daySessions = sessionsByDate.get(day.key) || [];

            return (
              <div
                key={day.key}
                className={`flex h-[360px] flex-col rounded-xl border transition-colors ${
                  day.isToday
                    ? "border-primary/70 bg-primary/[0.04] ring-1 ring-primary/20"
                    : "border-border bg-bg-field/50"
                }`}
              >
                <div
                  className={`flex items-center justify-between border-b px-3 py-2.5 ${
                    day.isToday
                      ? "rounded-t-[11px] border-primary/20 bg-primary/10"
                      : "border-border/70"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-text-dark">
                      {t(day.weekday)}
                    </p>
                    <p className="text-[11px] text-text-muted">
                      {day.dateText}
                    </p>
                  </div>
                  {day.isToday && (
                    <span className="shrink-0 rounded-md bg-primary px-2 py-0.5 text-[10px] font-semibold text-white">
                      {t("امروز")}
                    </span>
                  )}
                </div>

                <div className="flex-1 space-y-2 overflow-y-auto p-2.5">
                  {daySessions.length === 0 ? (
                    <div className="flex h-full items-center justify-center">
                      <p className="text-center text-xs text-text-muted">
                        {t("بدون کلاس")}
                      </p>
                    </div>
                  ) : (
                    daySessions.map((session) => (
                      <div
                        key={session.id}
                        className="rounded-lg border border-border/90 bg-bg-main p-2.5 transition-all hover:border-primary/50"
                      >
                        <p className="line-clamp-2 text-xs font-bold text-text-dark">
                          {session.courseTitle}
                        </p>

                        <div className="mt-1.5 flex items-center justify-between gap-1 text-[11px] text-text-muted">
                          <span className="inline-flex items-center gap-1">
                            <Clock size={11} className="text-primary" />
                            <span dir="ltr">
                              {session.startTime} - {session.endTime}
                            </span>
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => onJoinSession(session)}
                          className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-1 rounded-md bg-primary/90 px-2 py-1 text-[11px] font-medium text-white transition-colors hover:bg-primary"
                        >
                          <Play size={11} />
                          <span>{t("ورود")}</span>
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
