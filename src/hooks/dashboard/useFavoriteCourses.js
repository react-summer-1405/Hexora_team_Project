import { useApiQuery } from "../../Components/hooks/useLocale";
import { getMyFavoriteCourses } from "../../core/services/dashboard/favorite.api";

export const useFavoriteCourses = () => {
  return useApiQuery({
    queryKey: ["favorite-courses"],
    queryFn: getMyFavoriteCourses,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
};
