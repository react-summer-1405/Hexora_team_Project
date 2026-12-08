import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";

import { getMyCourses } from "../../core/services/dashboard/myCourses.api";
import { getMySessions } from "../../core/services/dashboard/mySchedule/schedule";
import OnlineMeetingRoom from "../../Components/dashboard/onlineClass/OnlineMeetingRoom";
import WeeklyScheduleSection from "../../Components/dashboard/onlineClass/WeeklyScheduleSection";
import EnrolledCoursesSection from "../../Components/dashboard/onlineClass/EnrolledCoursesSection";
import CourseSessionsModal from "../../Components/dashboard/onlineClass/CourseSessionsModal";
import useLocale, { useApiQuery, useApiText } from "../../Components/hooks/useLocale";
import {
  buildWeekDays,
  normalizeEnrolledCourses,
  normalizeSessionsWithCourses,
} from "./onlineClassUtils";

export default function OnlineClassesPage() {
  const { t, language, direction } = useLocale();
  const apiText = useApiText();
  const [searchParams, setSearchParams] = useSearchParams();

  const authState = useSelector((state) => state.auth || {});
  const userId = authState.userId || authState.user?.id || "guest";
  const userName =
    authState.userName ||
    authState.fullName ||
    authState.user?.name ||
    authState.user?.fullName ||
    t("کاربر هگزورا");

  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [isSessionsModalOpen, setIsSessionsModalOpen] = useState(false);
  const [activeMeeting, setActiveMeeting] = useState(null);

  const { data: coursesData, isLoading: isCoursesLoading } = useApiQuery({
    queryKey: ["online-my-courses", userId],
    queryFn: () => getMyCourses({ page: 1, rows: 50, search: "" }),
    enabled: Boolean(userId),
  });

  const { data: sessionsData, isLoading: isSessionsLoading } = useApiQuery({
    queryKey: ["online-my-sessions", userId],
    queryFn: getMySessions,
    enabled: Boolean(userId),
  });

  const weekDays = useMemo(
    () => buildWeekDays(language, weekOffset),
    [language, weekOffset],
  );

  const weekRangeLabel = useMemo(() => {
    if (!weekDays.length) return "";
    return `${weekDays[0].dateText} – ${weekDays[weekDays.length - 1].dateText}`;
  }, [weekDays]);

  const enrolledCourses = useMemo(
    () => normalizeEnrolledCourses(coursesData, t),
    [coursesData, t],
  );

  const allSessions = useMemo(
    () => normalizeSessionsWithCourses(sessionsData, enrolledCourses, t),
    [sessionsData, enrolledCourses, t],
  );

  const sessionsByDate = useMemo(() => {
    const map = new Map();
    allSessions.forEach((session) => {
      if (!session.dateKey) return;
      const arr = map.get(session.dateKey) || [];
      arr.push(session);
      map.set(session.dateKey, arr);
    });
    return map;
  }, [allSessions]);

  useEffect(() => {
    const qpCourseId = searchParams.get("courseId");
    const qpSessionId = searchParams.get("sessionId");
    if (qpCourseId && qpSessionId && !activeMeeting) {
      const matchedSession = allSessions.find(
        (s) => String(s.id) === String(qpSessionId),
      );
      setActiveMeeting({
        courseId: qpCourseId,
        sessionId: qpSessionId,
        sessionTitle:
          matchedSession?.courseTitle || `${t("جلسه")} #${qpSessionId}`,
      });
    }
  }, [searchParams, allSessions, activeMeeting, t]);

  const currentCourse = enrolledCourses.find(
    ({ courseId, courseGroupId }) =>
      courseId === selectedCourse?.courseId && courseGroupId === selectedCourse?.courseGroupId,
  ) ?? selectedCourse;
  const meetingTitle = activeMeeting
    ? allSessions.find(({ id }) => String(id) === String(activeMeeting.sessionId))?.courseTitle
      || apiText(activeMeeting.sessionTitle)
    : "";

  const courseSessions = useMemo(() => {
    if (!selectedCourse) return [];
    if (selectedCourse.courseGroupId) {
      return allSessions.filter(
        (s) => String(s.courseGroupId) === String(selectedCourse.courseGroupId),
      );
    }
    return allSessions.filter(
      (s) => String(s.courseId) === String(selectedCourse.courseId),
    );
  }, [selectedCourse, allSessions]);

  const handleOpenCourseModal = (course) => {
    setSelectedCourse(course);
    setIsSessionsModalOpen(true);
  };

  const handleStartSessionMeeting = (session, courseIdOverride = null) => {
    const resolvedCourseId =
      courseIdOverride ??
      session.courseId ??
      selectedCourse?.courseId ??
      "general";

    setIsSessionsModalOpen(false);
    setActiveMeeting({
      courseId: resolvedCourseId,
      sessionId: session.id,
      sessionTitle: session.courseTitle,
    });
  };

  const handleCloseMeeting = () => {
    setActiveMeeting(null);
    if (searchParams.get("courseId") || searchParams.get("sessionId")) {
      setSearchParams({});
    }
  };

  return (
    <div
      dir={direction}
      className="w-full space-y-6 rounded-[24px] p-4 text-start sm:p-6"
    >
      {activeMeeting && (
        <OnlineMeetingRoom
          courseId={activeMeeting.courseId}
          sessionId={activeMeeting.sessionId}
          sessionTitle={meetingTitle}
          userId={userId}
          userName={userName}
          onClose={handleCloseMeeting}
        />
      )}

      <WeeklyScheduleSection
        weekDays={weekDays}
        weekRangeLabel={weekRangeLabel}
        weekOffset={weekOffset}
        onPrevWeek={() => setWeekOffset((prev) => prev - 1)}
        onResetWeek={() => setWeekOffset(0)}
        onNextWeek={() => setWeekOffset((prev) => prev + 1)}
        sessionsByDate={sessionsByDate}
        isLoading={isSessionsLoading}
        onJoinSession={handleStartSessionMeeting}
      />

      <EnrolledCoursesSection
        courses={enrolledCourses}
        isLoading={isCoursesLoading}
        onSelectCourse={handleOpenCourseModal}
      />

      <CourseSessionsModal
        isOpen={isSessionsModalOpen}
        onClose={() => setIsSessionsModalOpen(false)}
        course={currentCourse}
        sessions={courseSessions}
        onJoinSession={handleStartSessionMeeting}
      />
    </div>
  );
}
