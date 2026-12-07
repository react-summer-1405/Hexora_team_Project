import useLocale from "../../../../../hooks/useLocale";
import Button from "../../../../../common/Button";
import book from "../../../../../../assets/icons/details/book.svg";
import archive from "../../../../../../assets/icons/details/archive.svg";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  addCourseFavorite,
  addCourseReserve,
  deleteCourseFavorite,
} from "../../../../../../core/services/courses/courseHandling";
import toast from "react-hot-toast";
import LikeAndDislike from "./LikeAndDislike";

const ButtonsHandler = ({
  toggleReserve,
  dissLikeCount = 0,
  likeCount = 0,
  userIsLiked,
  userIsDissLike,
  userLikeId,
  userDissLikeId,
  isCourseReseve,
  isUserFavorite,
  courseId,
  userFavoriteId,
}) => {
  const { t, apiMessage } = useLocale();
  const queryClient = useQueryClient();
  const [optimisticFav, setOptimisticFav] = useState(null);

  const favView = optimisticFav ?? isUserFavorite;

  const favoriteMutation = useMutation({
    mutationFn: (nextFav) =>
      nextFav
        ? addCourseFavorite(courseId)
        : deleteCourseFavorite(userFavoriteId),

    onMutate: (nextFav) => {
      setOptimisticFav(nextFav);
    },

    onError: (error) => {
      setOptimisticFav(null);

      toast.error(apiMessage(error.response?.data?.message, "مشکلی پیش آمد"));
    },

    onSuccess: (data) => {
      toast.success(apiMessage(data?.message, "عملیات موفق بود"));
    },

    onSettled: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["getCourseById", courseId],
      });

      setOptimisticFav(null);
    },
  });

  const reserveMutation = useMutation({
    mutationFn: () => addCourseReserve(courseId),

    onSuccess: (data) => {
      toast.success(apiMessage(data?.message, "عملیات موفق بود"));
      toggleReserve();
    },

    onError: (error) => {
      toast.error(apiMessage(error.response?.data?.message, "مشکلی پیش آمد"));
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: ["getCourseById", courseId],
      });
    },
  });

  const handleFavorite = () => {
    if (favoriteMutation.isPending) return;
    favoriteMutation.mutate(!favView);
  };

  const handleReserve = () => {
    if (reserveMutation.isPending) return;
    reserveMutation.mutate(courseId);
  };

  return (
    <div className="buttons-handler w-full flex flex-row flex-wrap  justify-start items-center gap-4 ">
      <Button
        content={isCourseReseve ? t("رزرو شده") : t("رزرو دوره")}
        color="bg-primary"
        icon={book}
        customStyle="hidden md:flex md:px-11 py-4"
        onClick={handleReserve}
      />
      <Button
        content={favView ? t("حذف از لیست موردعلاقه") : t("اضافه به لیست موردعلاقه")}
        icon={archive}
        iconSize="w-6 h-6 dark:invert hidden md:block"
        customStyle="py-4 md:px-11"
        onClick={handleFavorite}
      />
      <LikeAndDislike
        courseId={courseId}
        likeCount={likeCount}
        dissLikeCount={dissLikeCount}
        userIsLiked={userIsLiked}
        userIsDissLike={userIsDissLike}
        userLikeId={userLikeId}
        userDissLikeId={userDissLikeId}
      />{" "}
    </div>
  );
};

export default ButtonsHandler;
