import { useApiQuery } from "../../Components/hooks/useLocale";
import { getMyCoursesReserve } from "../../core/services/dashboard/reserve.api";

export const useMyCourseReservations = () => {
  return useApiQuery({
    queryKey: ["my-course-reservations"],
    queryFn: getMyCoursesReserve,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
};