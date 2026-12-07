import useLocale from "../../../../hooks/useLocale";
import { useNavigate } from "react-router-dom";
import Button from "../../../../common/Button";
import Topic from "../../../../common/texts/Topic";
import TopCourses from "./TopCourses";
import { useGSAP } from "@gsap/react";
import { useRef } from "react";
import { SplitText } from "gsap/SplitText";
import gsap from "gsap";

const TopCoursesSection = () => {
  const navigate = useNavigate();

  const containerRef = useRef(null);
    const buttonRef = useRef(null);
  const { t, language } = useLocale();


 useGSAP(
    () => {
      const split = SplitText.create(".title-text", { type: "words" });

      gsap.from(split.words, {
        yPercent: 110,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: "expo.out",
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 70%",
          once: true,
        },
      });

      gsap.from(buttonRef.current, {
        y: 20,
        scale: 0.8,
        autoAlpha: 0,
        duration: 0.9,
        ease: "back.out(1.7)",
        clearProps: "transform,opacity,visibility",
        scrollTrigger: {
          trigger: buttonRef.current,
          start: "top 95%",
          once: true,
        },
      });
    },
    { scope: containerRef },
  );
  return (
    <div
      ref={containerRef}
      className="flex flex-col items-center justify-center p-3  gap-10 overflow-hidden"
    >
      <Topic key={language} content={t("دوره های برتر هفته")} className="title-text" />
      <TopCourses />
      <div className="button">
        <Button content={t("مشاهده بیشتر")} onClick={() => navigate("/courses")} />
      </div>
    </div>
  );
};

export default TopCoursesSection;
