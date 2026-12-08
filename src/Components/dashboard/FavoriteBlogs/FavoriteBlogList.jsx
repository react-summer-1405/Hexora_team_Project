
import { useState, useEffect, useMemo } from "react";
import useLocale from "../../hooks/useLocale";
import { Skeleton } from "@heroui/react";
import viewIcon from "../../../assets/icons/dashboard/view.png";
import cancelIcon from "../../../assets/icons/dashboard/cancel-01.png";
import DetailModal from "../../common/DetailModal/DetailModal";
import ConfirmModal from "../../common/ConfirmModal/ConfirmModal";
import Api_client from "../../../core/interceptor/interceptor";
import defaultReactImg from "../../../assets/images/react.png";
import toast from "react-hot-toast";

const getBlogKey = (blog, index = 0) =>
  String(blog.favoriteId || blog.newsId || blog.id || index);

const removeBlogFavorite = async (blog) => {
  const favoriteId = blog.favoriteId || blog.id;
  const newsId = blog.newsId || blog.news?.id;
  const targetId = favoriteId || newsId;

  const candidates = [
    {
      method: "delete",
      url: "/News/DeleteFavoriteNews",
      config: {
        params: {
          ...(favoriteId ? { FavoriteId: favoriteId, favoriteId } : {}),
          ...(newsId ? { NewsId: newsId, newsId } : {}),
        },
        data: {
          deleteEntityId: targetId,
          favoriteId,
          newsId,
          id: targetId,
        },
      },
    },
    {
      method: "delete",
      url: `/News/DeleteFavoriteNews/${targetId}`,
      config: {},
    },
    {
      method: "post",
      url: "/News/DeleteFavoriteNews",
      body: {
        deleteEntityId: targetId,
        favoriteId,
        newsId,
      },
    },
  ];

  let lastError = null;

  for (const req of candidates) {
    try {
      const response =
        req.method === "post"
          ? await Api_client.post(req.url, req.body)
          : await Api_client.delete(req.url, req.config);

      return response.data;
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError;
};

export default function FavoriteBlogList({
  blogs,
  isLoading,
  isError,
  onRemoved,
  onRefresh,
}) {
  const { t, locale, direction } = useLocale();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [imageStates, setImageStates] = useState({});
  const [blogToRemove, setBlogToRemove] = useState(null);
  const [removingKey, setRemovingKey] = useState(null);
  const [hiddenKeys, setHiddenKeys] = useState(new Set());

  const visibleBlogs = useMemo(
    () => Array.isArray(blogs)
      ? blogs.filter((blog, idx) => !hiddenKeys.has(getBlogKey(blog, idx)))
      : [],
    [blogs, hiddenKeys],
  );

  const selectedDetails = selectedItem && (
    visibleBlogs.find((item) => getBlogKey(item) === getBlogKey(selectedItem)) ?? selectedItem
  );

  const handleOpenModal = (item) => {
    setSelectedItem(item);
    setIsModalOpen(true);
  };

  const handleConfirmRemove = async () => {
    if (!blogToRemove) return;

    const key = getBlogKey(blogToRemove);

    if (removingKey === key) return;

    setRemovingKey(key);

    try {
      await removeBlogFavorite(blogToRemove);

      setHiddenKeys((prev) => {
        const next = new Set(prev);
        next.add(key);
        return next;
      });

      onRemoved?.(blogToRemove);
      onRefresh?.();
      setBlogToRemove(null);
      toast.success(t("بلاگ با موفقیت از علاقه‌مندی‌ها حذف شد."));
    } catch (err) {
      console.error("خطا در حذف بلاگ از علاقه‌مندی‌ها:", err);
      toast.error(t("خطا در حذف بلاگ از علاقه‌مندی‌ها."));
    } finally {
      setRemovingKey(null);
    }
  };

  useEffect(() => {
    visibleBlogs.forEach((blog, index) => {
      const currentId = blog.favoriteId || blog.newsId || blog.id || index;

      const imageUrl =
        blog.currentImageAddressTumb ||
        blog.news?.currentImageAddressTumb ||
        "/default-placeholder.png";

      if (imageStates[currentId]) return;

      setImageStates((prev) => ({
        ...prev,
        [currentId]: {
          isLoading: true,
          hasError: false,
          src: "",
        },
      }));

      const img = new window.Image();
      img.src = imageUrl;

      const timeoutId = setTimeout(() => {
        setImageStates((prev) => ({
          ...prev,
          [currentId]: {
            isLoading: false,
            hasError: true,
            src: defaultReactImg,
          },
        }));
      }, 1500);

      img.onload = () => {
        clearTimeout(timeoutId);

        setImageStates((prev) => ({
          ...prev,
          [currentId]: {
            isLoading: false,
            hasError: false,
            src: imageUrl,
          },
        }));
      };

      img.onerror = () => {
        clearTimeout(timeoutId);

        setImageStates((prev) => ({
          ...prev,
          [currentId]: {
            isLoading: false,
            hasError: true,
            src: defaultReactImg,
          },
        }));
      };
    });
  }, [visibleBlogs, imageStates]);

  if (isError) {
    return (
      <div
        className="py-10 text-center text-sm font-medium text-danger"
      >
        {t("خطا در دریافت اطلاعات. لطفا دوباره تلاش کنید.")}
      </div>
    );
  }

  return (
    <div
      className="flex flex-col gap-6 rounded-[24px] bg-bg-light p-4 pb-6 text-text-dark dark:bg-bg-field lg:p-6 lg:pb-8"
    >
       
      <div className="hidden h-[44px] items-center rounded-2xl bg-bg-field px-4 text-center text-sm font-medium text-text-muted dark:bg-bg-light lg:grid lg:grid-cols-[60px_1.5fr_1.5fr_1fr_1fr_100px_80px]">
        <span>#</span>
        <span className="text-start">{t("نام خبر")}</span>
        <span>{t("نویسنده")}</span>
        <span>{t("تاریخ انتشار")}</span>
        <span>{t("تاریخ آخرین ویرایش")}</span>
        <span>{t("وضعیت")}</span>
        <span></span>
      </div>

      <div className="flex flex-col gap-4 lg:gap-8">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, index) => (
            <div
              key={`skeleton-${index}`}
              className="flex flex-col gap-3 rounded-2xl bg-bg-main p-4 shadow-sm lg:grid lg:grid-cols-[60px_1.5fr_1.5fr_1fr_1fr_100px_80px] lg:items-center lg:gap-0 lg:bg-transparent lg:p-0 lg:text-center lg:shadow-none"
            >
              <div className="hidden lg:block">
                <Skeleton className="mx-auto h-12 w-12 rounded-[14px]">
                  <div className="h-full w-full rounded-[14px] bg-default-200" />
                </Skeleton>
              </div>

              <div className="flex items-center gap-3 lg:block lg:text-start">
                <Skeleton className="h-14 w-14 shrink-0 rounded-[14px] lg:hidden">
                  <div className="h-full w-full rounded-[14px] bg-default-200" />
                </Skeleton>

                <div className="flex w-full flex-col gap-2">
                  <Skeleton className="mt-1 h-4 w-3/4 rounded-lg lg:mt-0">
                    <div className="h-4 w-full rounded-lg bg-default-200" />
                  </Skeleton>
                </div>
              </div>

              <div className="flex items-center justify-between lg:block">
                <span className="text-xs font-normal text-text-muted lg:hidden">
                  {t("نویسنده:")}
                </span>

                <Skeleton className="h-4 w-24 rounded-lg lg:mx-auto">
                  <div className="h-4 w-full rounded-lg bg-default-200" />
                </Skeleton>
              </div>

              <div className="flex items-center justify-between lg:block">
                <span className="text-xs font-normal text-text-muted lg:hidden">
                  {t("تاریخ انتشار:")}
                </span>

                <Skeleton className="h-4 w-24 rounded-lg lg:mx-auto">
                  <div className="h-4 w-full rounded-lg bg-default-200" />
                </Skeleton>
              </div>

              <div className="flex items-center justify-between lg:block">
                <span className="text-xs font-normal text-text-muted lg:hidden">
                  {t("تاریخ ویرایش:")}
                </span>

                <Skeleton className="h-4 w-24 rounded-lg lg:mx-auto">
                  <div className="h-4 w-full rounded-lg bg-default-200" />
                </Skeleton>
              </div>

              <div className="mt-2 flex items-center justify-between border-t border-border pt-3 lg:mt-0 lg:contents lg:border-none lg:pt-0">
                <div className="flex items-center justify-start lg:mx-auto lg:justify-center">
                  <Skeleton className="h-6 w-16 rounded-full">
                    <div className="h-6 w-full rounded-full bg-default-200" />
                  </Skeleton>
                </div>

                <div className="flex items-center justify-end gap-3 lg:justify-center">
                  <Skeleton className="h-[24px] w-[24px] rounded-full">
                    <div className="h-full w-full rounded-full bg-default-200" />
                  </Skeleton>

                  <Skeleton className="h-[20px] w-[20px] rounded-full">
                    <div className="h-full w-full rounded-full bg-default-200" />
                  </Skeleton>
                </div>
              </div>
            </div>
          ))
        ) : visibleBlogs.length === 0 ? (
          <div className="py-10 text-center text-sm text-text-muted">
            {t("هیچ بلاگی یافت نشد.")}
          </div>
        ) : (
          visibleBlogs.map((blog, index) => {
            const currentId =
              blog.favoriteId || blog.newsId || blog.id || index;

            const blogKey = getBlogKey(blog, index);

            const title =
              blog.title || blog.news?.title || t("نامشخص");

            const author = blog.auther || t("نامشخص");

            const publishDate = blog.news?.insertDate;
            const updateDate = blog.news?.updateDate;
            const isActive = blog.news?.active;

            const imgState = imageStates[currentId] || {
              isLoading: true,
              hasError: false,
              src: "",
            };

            return (
              <div
                key={blogKey}
                className="flex flex-col gap-3 rounded-2xl bg-bg-main p-4 shadow-sm lg:grid lg:grid-cols-[60px_1.5fr_1.5fr_1fr_1fr_100px_80px] lg:items-center lg:gap-0 lg:bg-transparent lg:p-0 lg:text-center lg:shadow-none"
              >
                 
                <div className="hidden lg:block">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center overflow-hidden rounded-[14px] bg-bg-field shadow-sm">
                    {imgState.isLoading ? (
                      <div className="h-full w-full animate-pulse rounded-[14px] bg-border" />
                    ) : (
                      <img
                        src={imgState.src}
                        alt={title}
                        className={`h-full w-full rounded-[14px] ${
                          imgState.hasError
                            ? "object-contain p-2"
                            : "object-cover"
                        }`}
                      />
                    )}
                  </div>
                </div>

                 
                <div className="flex min-w-0 items-center gap-3 lg:block lg:text-start">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-[14px] bg-bg-field shadow-sm lg:hidden">
                    {imgState.isLoading ? (
                      <div className="h-full w-full animate-pulse rounded-[14px] bg-border" />
                    ) : (
                      <img
                        src={imgState.src}
                        alt={title}
                        className={`h-full w-full rounded-[14px] ${
                          imgState.hasError
                            ? "object-contain p-2"
                            : "object-cover"
                        }`}
                      />
                    )}
                  </div>

                  <span className="truncate text-sm font-bold text-text-dark">
                    {title}
                  </span>
                </div>

                 
                <div className="flex items-center justify-between text-sm font-bold text-text-dark lg:block lg:font-medium">
                  <span className="text-xs font-normal text-text-muted lg:hidden">
                    {t("نویسنده:")}
                  </span>

                  <span>{author}</span>
                </div>

                 
                <div className="flex items-center justify-between text-sm font-medium text-text-dark lg:block">
                  <span className="text-xs font-normal text-text-muted lg:hidden">
                    {t("تاریخ انتشار:")}
                  </span>

                  <span>
                    {publishDate
                      ? new Date(publishDate).toLocaleDateString(locale)
                      : t("ثبت نشده")}
                  </span>
                </div>

                 
                <div className="flex items-center justify-between text-sm font-medium text-text-dark lg:block">
                  <span className="text-xs font-normal text-text-muted lg:hidden">
                    {t("تاریخ ویرایش:")}
                  </span>

                  <span>
                    {updateDate
                      ? new Date(updateDate).toLocaleDateString(locale)
                      : t("ثبت نشده")}
                  </span>
                </div>

                 
                <div className="mt-2 flex items-center justify-between border-t border-border pt-3 lg:mt-0 lg:contents lg:border-none lg:pt-0">
                  <div className="flex items-center justify-start lg:mx-auto lg:justify-center">
                    <span
                      className={`rounded-full px-4 py-1.5 text-[11px] font-medium tracking-wide text-white ${
                        isActive
                          ? "bg-emerald-600"
                          : "bg-danger"
                      }`}
                    >
                      {isActive ? t("فعال") : t("غیرفعال")}
                    </span>
                  </div>

                  <div className="flex items-center justify-end gap-3 lg:justify-center">
                    <button
                      type="button"
                      aria-label={t("مشاهده")}
                      className="transition-opacity hover:opacity-70 cursor-pointer"
                      onClick={() => handleOpenModal(blog)}
                    >
                      <img
                        src={viewIcon}
                        alt={t("مشاهده")}
                        className="h-[24px] w-[24px]"
                      />
                    </button>

                    <button
                      type="button"
                      disabled={removingKey === blogKey}
                      onClick={() => setBlogToRemove(blog)}
                      aria-label={t("حذف از علاقه‌مندی‌ها")}
                      className="transition-opacity cursor-pointer hover:opacity-70 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <img
                        src={cancelIcon}
                        alt={t("حذف")}
                        className="h-[20px] w-[20px]"
                      />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <DetailModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        data={selectedDetails}
        type="blog"
      />

      <ConfirmModal
        isOpen={Boolean(blogToRemove)}
        onClose={() => !removingKey && setBlogToRemove(null)}
        onConfirm={handleConfirmRemove}
        title={t("حذف از علاقه‌مندی‌ها")}
        description={t(
          "آیا مطمئن هستید که می‌خواهید این بلاگ را از لیست علاقه‌مندی‌ها حذف کنید؟"
        )}
        itemName={blogToRemove?.title || blogToRemove?.news?.title || ""}
        confirmText={t("بله، حذف شود")}
        cancelText={t("انصراف")}
        isLoading={Boolean(removingKey)}
        variant="danger"
      />
    </div>
  );
}
