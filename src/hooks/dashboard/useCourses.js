import { useLocalizedQuery } from "../../Components/hooks/useLocale";
import { getMyCourses } from "../../core/services/dashboard/course.api";

export const useCourses = (params = {}) => {
  return useLocalizedQuery({
    queryKey: ["myCourses", params],
    queryFn: () => getMyCourses(params),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
};
