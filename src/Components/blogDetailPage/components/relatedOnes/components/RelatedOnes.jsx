import useLocale, { useLocalizedApiData } from "../../../../hooks/useLocale";
import { useQuery } from "@tanstack/react-query";
import Button from "../../../../common/Button";
import useToggle from "../../../../hooks/useToggle";
import RelatedOnesPending from "../../pendings/components/RelatedOnesPending";
import BlogCard from "../../../../landing/components/topBlogs/components/blogCard/components/BlogCard";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useRef } from "react";
import getBlogsByPagination from "../../../../../core/services/blogs/getBlogsByPagination";

const RelatedOnes = ({ blog }) => {
  const { t } = useLocale();
  const [isOpen, toggle] = useToggle(false);

  const techName = blog?.newsCatregoryName;

  const { data, isPending } = useQuery({
    queryKey: ["getRelatedBlogs"],
    queryFn: getBlogsByPagination,
  });

  const blogs = data?.news ?? [];

console.log(blogs , techName);


  const relatedBlogs = blogs.filter(
    (blog) => blog.newsCatregoryName === techName,
  );
  const localizedBlogs = useLocalizedApiData(relatedBlogs);

  const sectionRef = useRef();

useGSAP(
  () => {
    if (isPending || relatedBlogs.length === 0) return;

    gsap.from(".related-title", {
      opacity: 0,
      y: 24,
      duration: 0.7,
      ease: "power3.out",
      clearProps: "transform,opacity",
      scrollTrigger: {
        trigger: ".related-title",
        start: "top 90%",
        once: true,
      },
    });

    gsap.from(".related-grid > *", {
      opacity: 0,
      y: 40,
      duration: 0.7,
      stagger: 0.1,
      ease: "power3.out",
      clearProps: "transform,opacity",
      scrollTrigger: {
        trigger: ".related-grid",
        start: "top 85%",
        once: true,
      },
    });
  },
  { scope: sectionRef, dependencies: [isPending, relatedBlogs.length] },
);

  if (isPending) return <RelatedOnesPending />;

  if (relatedBlogs.length !== 0)
    return (
      <div className="flex flex-col gap-6 "ref={sectionRef}>
        <h3 className="related-title text-[20px] font-bold text-text-muted items-start">
          {t("بلاگ‌های مرتبط")}
        </h3>
        <div
          data-collapsed={!isOpen}
          className={`related-grid flex flex-row flex-wrap  items-start justify-center md:justify-center p-4 gap-5 ${isOpen ? "h-max" : "h-96"} overflow-hidden  `}
        >
          {localizedBlogs.map((blog) => (
            <BlogCard key={blog.id} blog={blog} />
          ))}
        </div>        


        {relatedBlogs.length > 1 && (
          <Button
            content={isOpen ? t("مشاهده کمتر") : t("مشاهده بیشتر")}
            customStyle={`self-center ${relatedBlogs.length === 2 ? "md:hidden" : relatedBlogs.length === 3 ? "xl:hidden" : ""}`}
            onClick={toggle}
          />
        )}
      </div>
    );
};

export default RelatedOnes;
