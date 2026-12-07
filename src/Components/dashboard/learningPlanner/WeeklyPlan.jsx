import { useState } from "react";
import { Calendar as CalendarIcon, Target, List } from "react-feather";

import FullCalendar from "@fullcalendar/react";
import timeGridPlugin from "@fullcalendar/timegrid";
import dayGridPlugin from "@fullcalendar/daygrid";
import listPlugin from "@fullcalendar/list";
import interactionPlugin from "@fullcalendar/interaction";

import faLocale from "@fullcalendar/core/locales/fa";

import DailyTask from "./DailyTask";
import LearningProgress from "./LearningProgress";
import useLocale from "../../hooks/useLocale";

const days = [
  { id: "saturday", fa: "شنبه", en: "Saturday" },
  { id: "sunday", fa: "یکشنبه", en: "Sunday" },
  { id: "monday", fa: "دوشنبه", en: "Monday" },
  { id: "tuesday", fa: "سه‌شنبه", en: "Tuesday" },
  { id: "wednesday", fa: "چهارشنبه", en: "Wednesday" },
  { id: "thursday", fa: "پنجشنبه", en: "Thursday" },
  { id: "friday", fa: "جمعه", en: "Friday" },
];

// تاریخ شروع هفته جاری؛ شنبه
const getCurrentWeekStart = () => {
  const today = new Date();
  const day = today.getDay();
  const daysSinceSaturday = (day + 1) % 7;

  const saturday = new Date(today);

  saturday.setDate(today.getDate() - daysSinceSaturday);
  saturday.setHours(0, 0, 0, 0);

  return saturday;
};

// ساخت کلید هفته
const getCurrentWeekKey = () => {
  const saturday = getCurrentWeekStart();

  const year = saturday.getFullYear();
  const month = String(saturday.getMonth() + 1).padStart(2, "0");
  const date = String(saturday.getDate()).padStart(2, "0");

  return `${year}-${month}-${date}`;
};

// ساخت تاریخ محلی بدون تبدیل UTC
const formatLocalDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const WeeklyPlan = ({ plan, progress, onTaskCompleted }) => {
  const { t, language, direction } = useLocale();

  const isPersian = language === "fa";

  const weekKey = getCurrentWeekKey();
  const weekStart = getCurrentWeekStart();

  const weekProgress = progress?.[weekKey] || {};

  const [viewMode, setViewMode] = useState("list");

  const [selectedDay, setSelectedDay] = useState(
    plan.days?.[0]?.day || "saturday",
  );

  const activeDay = plan.days?.some((day) => day.day === selectedDay)
    ? selectedDay
    : plan.days?.[0]?.day || "saturday";

  const selectedDayData = plan.days?.find((day) => day.day === activeDay);

  const tasks = selectedDayData?.tasks || [];

  const completedCount = tasks.filter(
    (task) => weekProgress?.[task.id]?.completed,
  ).length;

  // ثبت وضعیت فعالیت
  const handleTaskToggle = (taskId, completed) => {
    onTaskCompleted(taskId, completed, weekKey);
  };

  // تبدیل برنامه به رویدادهای FullCalendar
  const calendarEvents = [];

  plan.days?.forEach((day) => {
    const dayIndex = days.findIndex((item) => item.id === day.day);

    if (dayIndex === -1) return;

    const eventDate = new Date(weekStart);

    eventDate.setDate(weekStart.getDate() + dayIndex);

    const dateString = formatLocalDate(eventDate);

    day.tasks?.forEach((task) => {
      const isCompleted = !!weekProgress?.[task.id]?.completed;

      calendarEvents.push({
        id: task.id,
        title: task.title,
        start: `${dateString}T${task.startTime}:00`,
        end: `${dateString}T${task.endTime}:00`,
        backgroundColor: isCompleted ? "#707070" : "#3772ff",
        borderColor: isCompleted ? "#707070" : "#3772ff",
        textColor: "#ffffff",
        extendedProps: {
          description: task.description,
          duration: task.duration,
          completed: isCompleted,
        },
      });
    });
  });

  // کلیک روی فعالیت در تقویم
  const handleCalendarEventClick = (info) => {
    const taskId = info.event.id;

    const isCompleted = !!weekProgress?.[taskId]?.completed;

    handleTaskToggle(taskId, !isCompleted);
  };

  return (
    <section
      dir={direction}
      className="space-y-5 rounded-xl border border-border bg-bg-main p-5 dark:bg-bg-dark"
    >
      <LearningProgress plan={plan} progress={progress} weekKey={weekKey} />
      {/* عنوان و هدف برنامه */}
      <div className="flex items-start gap-3">
        <div className="rounded-lg bg-primary/10 p-3 text-primary">
          <Target size={22} />
        </div>

        <div>
          <h2 className="font-semibold text-text-dark dark:text-text-light">
            {t("برنامه هفتگی شما")}
          </h2>

          <p className="mt-1 text-sm text-text-muted">
            {plan.weeklyGoal || t("هدف هفتگی شما")}
          </p>
        </div>
      </div>

      {/* خلاصه برنامه */}
      {plan.summary && (
        <p className="rounded-lg bg-bg-light p-4 text-sm leading-7 text-text-muted dark:bg-bg-lightDark">
          {plan.summary}
        </p>
      )}

      {/* تغییر حالت نمایش */}
      <div className="flex items-center gap-2 rounded-lg bg-bg-light p-1 dark:bg-bg-lightDark">
        <button
          type="button"
          onClick={() => setViewMode("list")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2 text-sm transition ${
            viewMode === "list"
              ? "bg-primary text-white"
              : "text-text-muted hover:text-text-dark dark:hover:text-text-light"
          }`}
        >
          <List size={17} />
          {t("نمای لیستی")}
        </button>

        <button
          type="button"
          onClick={() => setViewMode("calendar")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2 text-sm transition ${
            viewMode === "calendar"
              ? "bg-primary text-white"
              : "text-text-muted hover:text-text-dark dark:hover:text-text-light"
          }`}
        >
          <CalendarIcon size={17} />
          {t("نمای تقویمی")}
        </button>
      </div>

      {/* نمای لیستی */}
      {viewMode === "list" && (
        <div className="space-y-4">
          {/* انتخاب روز */}
          <div className="flex gap-2 overflow-x-auto pb-2">
            {days.map((day) => {
              const isSelected = activeDay === day.id;
              const dayTasks =
                plan.days?.find((item) => item.day === day.id)?.tasks || [];

              const dayCompleted = dayTasks.filter(
                (task) => weekProgress?.[task.id]?.completed,
              ).length;

              return (
                <button
                  key={day.id}
                  type="button"
                  onClick={() => setSelectedDay(day.id)}
                  className={`flex min-w-20 flex-col items-center gap-2 rounded-lg border px-3 py-3 text-sm transition ${
                    isSelected
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-text-muted hover:border-primary"
                  }`}
                >
                  <span>{isPersian ? day.fa : day.en}</span>

                  <span className="text-xs">
{dayCompleted}/{dayTasks.length || 0}                  </span>
                </button>
              );
            })}
          </div>

          {/* فعالیت‌های روز */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <CalendarIcon size={18} className="text-primary" />

              <h3 className="font-medium text-text-dark dark:text-text-light">
                {isPersian
                  ? days.find((day) => day.id === activeDay)?.fa || "شنبه"
                  : days.find((day) => day.id === activeDay)?.en || "Saturday"}
              </h3>

              <span className="text-xs text-text-muted">
                ({completedCount}/{tasks.length})
              </span>
            </div>

            {tasks.length === 0 ? (
              <div className="rounded-lg bg-bg-light p-6 text-center text-sm text-text-muted dark:bg-bg-lightDark">
                {t("برای این روز فعالیتی برنامه‌ریزی نشده است.")}
              </div>
            ) : (
              tasks.map((task) => {
                const isCompleted = !!weekProgress?.[task.id]?.completed;

                return (
                  <DailyTask
                    key={task.id}
                    task={task}
                    isCompleted={isCompleted}
                    onToggle={() => handleTaskToggle(task.id, !isCompleted)}
                  />
                );
              })
            )}
          </div>
        </div>
      )}

      {/* نمای تقویمی */}
      {viewMode === "calendar" && (
        <div className="min-w-0 overflow-x-auto">
          {calendarEvents.length === 0 ? (
            <div className="rounded-lg bg-bg-light p-6 text-center text-sm text-text-muted dark:bg-bg-lightDark">
              {t("فعالیتی برای نمایش در تقویم وجود ندارد.")}
            </div>
          ) : (
            <div className="min-w-[650px] text-text-dark dark:text-text-light">
              <FullCalendar
                plugins={[
                  timeGridPlugin,
                  dayGridPlugin,
                  listPlugin,
                  interactionPlugin,
                ]}
                initialView="timeGridWeek"
                initialDate={weekStart}
                firstDay={6}
                locale={isPersian ? faLocale : "en"}
                direction={direction}
                headerToolbar={{
                  left: "prev,next today",
                  center: "title",
                  right: "timeGridWeek,timeGridDay,listWeek",
                }}
                buttonText={{
                  today: t("امروز"),
                  week: t("هفته"),
                  day: t("روز"),
                  list: t("لیست"),
                }}
                events={calendarEvents}
                eventClick={handleCalendarEventClick}
                height="auto"
                allDaySlot={false}
                slotMinTime="06:00:00"
                slotMaxTime="23:00:00"
                slotDuration="00:30:00"
                nowIndicator
                expandRows
                eventDisplay="block"
                dayMaxEvents
                eventTimeFormat={{
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: false,
                }}
                eventContent={(info) => (
                  <div className="overflow-hidden p-1 text-xs">
                    <div className="font-semibold">{info.event.title}</div>

                    <div className="mt-1 opacity-90">{info.timeText}</div>
                  </div>
                )}
              />
            </div>
          )}

          <p className="mt-3 text-xs text-text-muted">
            {t("برای ثبت یا لغو انجام فعالیت، روی آن در تقویم کلیک کنید.")}
          </p>
        </div>
      )}
    </section>
  );
};

export default WeeklyPlan;
