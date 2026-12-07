import useLocale, { useLocalizedApiData } from "../../../../hooks/useLocale";
import { useQuery } from "@tanstack/react-query";
import CourseCard from "../../../../landing/components/topCourses/components/course/components/CourseCard";
import getCoursesByPagination from "../../../../../core/services/courses/getCoursesByPagination";
import Button from "../../../../common/Button";
import useToggle from "../../../../hooks/useToggle";
import RelatedOnesPending from "../../pendings/components/RelatedOnesPending";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";

const RelatedOnes = ({ course }) => {
  const { t } = useLocale();
  const [isOpen, toggle] = useToggle(false);
  
 const sectionRef = useRef();
  const techNames =
    course?.courseTech
      ?.map((item) => item?.tech?.techName?.trim())
      .filter(Boolean) ?? [];

  const { data, isPending } = useQuery({
    queryKey: ["getRelatedCourses"],
    queryFn: getCoursesByPagination,
  });

  const courses = data?.courseFilterDtos ?? [];

  const relatedCourses = courses.filter((course) =>
    techNames.some((tech) =>
      course.technologyList?.toLowerCase().includes(tech.toLowerCase()),
    ),
    
  );
  const localizedCourses = useLocalizedApiData(relatedCourses);

  useGSAP(
    () => {
      if (isPending || relatedCourses.length === 0) return;
  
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
    { scope: sectionRef, dependencies: [isPending, relatedCourses.length] },
  );
  

  if (isPending) return <RelatedOnesPending />;

  if (relatedCourses.length !== 0)
    return (
      <div className="flex flex-col gap-6 "ref={sectionRef}>
        <h3 className="related-title text-[20px] font-bold text-text-muted items-start">
{t( " دوره های مرتبط")}        </h3>
        <div
                  data-collapsed={!isOpen}

          className={ ` related-grid flex flex-row flex-wrap items-start justify-center md:justify-start gap-4 ${isOpen ? "h-max" : "h-95"} p-4 overflow-hidden  `}
        >
          {localizedCourses.map((course) => (
            <CourseCard key={course.courseId} course={course} />
          ))}
        </div>

        {relatedCourses.length > 1 && (
          <Button
            content={isOpen ? t("مشاهده کمتر") : t("مشاهده بیشتر")}
            customStyle={`self-center ${relatedCourses.length === 2 ? "md:hidden" : relatedCourses.length === 3 ? "xl:hidden" : ""}`}
            onClick={toggle}
          />
        )}
      </div>
    );
};

export default RelatedOnes;
