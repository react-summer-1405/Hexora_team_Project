import { useApiQuery } from "../../Components/hooks/useLocale";
import { getMyFavoriteNews } from "../../core/services/dashboard/favoriteNews.api";

export const useFavoriteNews = () => {
  return useApiQuery({
    queryKey: ["favorite-news"],
    queryFn: getMyFavoriteNews,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
};
