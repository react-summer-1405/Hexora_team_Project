import DateObject from "react-date-object";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";

const DAY_MS = 24 * 60 * 60 * 1000;

export const ensureArray = (val) => {
  if (Array.isArray(val)) return val;
  if (Array.isArray(val?.data)) return val.data;
  if (Array.isArray(val?.items)) return val.items;
  if (Array.isArray(val?.result)) return val.result;
  return [];
};

export const toDateKey = (input) => {
  if (!input) return "";
  const d = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(d.getTime())) return String(input).slice(0, 10);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const formatDayLabel = (date, language) => {
  const isFa = String(language || "fa")
    .toLowerCase()
    .startsWith("fa");
  if (isFa) {
    const j = new DateObject({ date, calendar: persian, locale: persian_fa });
    return {
      weekday: j.format("dddd"),
      dateText: j.format("D MMMM"),
    };
  }
  return {
    weekday: date.toLocaleDateString("en-US", { weekday: "short" }),
    dateText: date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    }),
  };
};

export const buildWeekDays = (language, weekOffset = 0) => {
  const now = new Date();
  const todayKey = toDateKey(now);
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  );

  const diffFromSaturday = (startOfToday.getDay() + 1) % 7;
  const saturday = new Date(
    startOfToday.getTime() -
      diffFromSaturday * DAY_MS +
      weekOffset * 7 * DAY_MS,
  );

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(saturday.getTime() + i * DAY_MS);
    const key = toDateKey(d);
    const { weekday, dateText } = formatDayLabel(d, language);
    return {
      key,
      date: d,
      weekday,
      dateText,
      isToday: key === todayKey,
    };
  });
};

export const normalizeEnrolledCourses = (coursesData, t) => {
  const raw = Array.isArray(coursesData?.listOfMyCourses)
    ? coursesData.listOfMyCourses
    : ensureArray(coursesData);

  return raw.map((item, idx) => {
    const courseObj = item?.course || {};
    const courseId =
      item?.courseId ??
      courseObj?.courseId ??
      courseObj?.id ??
      item?.id ??
      idx + 1;
    const courseGroupId =
      item?.courseGroupId ?? courseObj?.courseGroupId ?? null;
    const title =
      item?.courseTitle ||
      courseObj?.title ||
      courseObj?.courseName ||
      `${t("دوره")} #${idx + 1}`;

    return {
      id: courseId,
      courseId,
      courseGroupId,
      title,
      teacherName: item?.fullName || "",
      raw: item,
    };
  });
};

export const normalizeSessionsWithCourses = (
  sessionsData,
  enrolledCourses,
  t,
) => {
  const groupMetaMap = new Map();
  enrolledCourses.forEach((course) => {
    if (course.courseGroupId) {
      groupMetaMap.set(String(course.courseGroupId), {
        courseId: course.courseId,
        courseTitle: course.title,
      });
    }
  });

  const list = ensureArray(sessionsData);
  return list.map((s, idx) => {
    const groupKey = s?.courseGroupId ? String(s.courseGroupId) : "";
    const matchedCourse = groupKey ? groupMetaMap.get(groupKey) : null;
    const courseTitle =
      matchedCourse?.courseTitle ||
      s?.courseTitle ||
      s?.sessionTitle ||
      s?.title ||
      t("کلاس آنلاین");

    return {
      id: s?.id ?? s?.sessionId ?? idx + 1,
      courseId: matchedCourse?.courseId ?? s?.courseId ?? groupKey ?? "general",
      courseGroupId: s?.courseGroupId ?? null,
      courseTitle,
      dateKey: toDateKey(s?.startDate),
      startTime: s?.startTime || "-",
      endTime: s?.endTime || "-",
      raw: s,
    };
  });
};
