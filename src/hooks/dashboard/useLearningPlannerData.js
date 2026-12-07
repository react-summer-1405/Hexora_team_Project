


import { useQuery } from "@tanstack/react-query";
import { useSelector } from "react-redux";

import { getProfileInfo } from "../../core/services/dashboard/profile.api";
import { getMyCourses } from "../../core/services/dashboard/course.api";
import { getMySessions, getSessionHomeWork } from "../../core/services/dashboard/mySchedule/schedule";
import { getMyCoursesReserve } from "../../core/services/dashboard/reserve.api";

// Query Keys اختصاصی Learning Planner
export const learningPlannerKeys = {
  all: ["learning-planner"],

  profile: () => [...learningPlannerKeys.all, "profile"],
  courses: () => [...learningPlannerKeys.all, "courses"],
  sessions: () => [...learningPlannerKeys.all, "sessions"],
  homework: () => [...learningPlannerKeys.all, "homework"],
  reservations: () => [...learningPlannerKeys.all, "reservations"],
};

const queryOptions = {
  staleTime: 5 * 60 * 1000,
  retry: 1,
  refetchOnWindowFocus: false,
};

export const usePlannerProfile = () => {
  const token = useSelector((state) => state.auth.token);

  return useQuery({
    queryKey: learningPlannerKeys.profile(),
    queryFn: getProfileInfo,
    enabled: Boolean(token),
    ...queryOptions,
  });
};

export const usePlannerCourses = () => {
  const token = useSelector((state) => state.auth.token);

  return useQuery({
    queryKey: learningPlannerKeys.courses(),
    queryFn: () => getMyCourses({
      page: 1,
      rows: 1000,
    }),
    enabled: Boolean(token),
    ...queryOptions,
  });
};

export const usePlannerSessions = () => {
  const token = useSelector((state) => state.auth.token);

  return useQuery({
    queryKey: learningPlannerKeys.sessions(),
    queryFn: getMySessions,
    enabled: Boolean(token),
    ...queryOptions,
  });
};

export const usePlannerHomework = () => {
  const token = useSelector((state) => state.auth.token);

  return useQuery({
    queryKey: learningPlannerKeys.homework(),
    queryFn: getSessionHomeWork,
    enabled: Boolean(token),
    ...queryOptions,
  });
};

export const usePlannerReservations = () => {
  const token = useSelector((state) => state.auth.token);

  return useQuery({
    queryKey: learningPlannerKeys.reservations(),
    queryFn: getMyCoursesReserve,
    enabled: Boolean(token),
    ...queryOptions,
  });
};
