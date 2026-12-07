import { useQuery } from "@tanstack/react-query";
import { getMyCoursesReserve } from "../../core/services/dashboard/reserve.api";

export const useMyCourseReservations = () => {
  return useQuery({
    queryKey: ["my-course-reservations"],
    queryFn: getMyCoursesReserve,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
};