import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

const canAnimate = () => window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
const clearMotion = "opacity,transform";
const cardContent = ".comparison-card-header, .comparison-details, .comparison-card-footer";

const useComparisonMotion = (scope, firstId, secondId, highlightDifferences) => {
  const previousSelection = useRef([]);

  useGSAP(() => {
    if (!canAnimate()) return;

    const intro = gsap.timeline({ defaults: { duration: 0.55, ease: "power3.out" } });

    intro
      .fromTo(
        ".comparison-page-heading, .comparison-section-heading",
        { opacity: 0.55, y: 8 },
        { opacity: 1, y: 0, stagger: 0.16, clearProps: clearMotion },
        0,
      )
      .fromTo(
        ".comparison-hero-copy h2 span, .comparison-hero-copy p",
        { opacity: 0.2, y: 14 },
        { opacity: 1, y: 0, stagger: 0.075, clearProps: clearMotion },
        0.04,
      );

    if (!scope.current.querySelector(".comparison-hero-art")?.offsetWidth) return;

    intro
      .fromTo(
        ".comparison-art-orbit, .comparison-art-connector",
        { opacity: 0 },
        { opacity: 1, stagger: 0.18, clearProps: "opacity" },
        0.08,
      )
      .fromTo(
        ".comparison-art-card-wrap",
        { opacity: 0, y: 22, scale: 0.9 },
        { opacity: 1, y: 0, scale: 1, stagger: 0.1, clearProps: clearMotion },
        0.12,
      )
      .fromTo(
        ".comparison-art-connector svg",
        { rotation: -38, scale: 0.65 },
        { rotation: 0, scale: 1, duration: 0.44, ease: "back.out(1.5)", clearProps: "transform" },
        0.26,
      );
  }, { scope });

  useGSAP(() => {
    const current = [firstId, secondId];
    const previous = previousSelection.current;
    previousSelection.current = current;
    if (!firstId || !canAnimate()) return;

    const cards = Array.from(scope.current.querySelectorAll(".comparison-course-card"));

    if (!previous[0]) {
      gsap.fromTo(
        cards,
        { opacity: 0.4, y: 15 },
        { opacity: 1, y: 0, duration: 0.48, stagger: 0.08, ease: "power3.out", clearProps: clearMotion },
      );
      return;
    }

    const swapped = Boolean(secondId && firstId === previous[1] && secondId === previous[0]);
    const sideBySide = window.matchMedia("(min-width: 701px)").matches;
    const direction = getComputedStyle(scope.current).direction === "rtl" ? -1 : 1;
    const transition = gsap.timeline({ defaults: { duration: 0.37, ease: "power3.out" } });

    cards.forEach((card, index) => {
      if (current[index] === previous[index]) return;

      const towardSlot = index === 0 ? 1 : -1;
      const x = swapped && sideBySide ? towardSlot * direction * 12 : 0;
      const y = swapped ? (sideBySide ? 0 : towardSlot * 8) : 8;

      transition.fromTo(
        card.querySelectorAll(cardContent),
        { opacity: 0.35, x, y },
        { opacity: 1, x: 0, y: 0, stagger: 0.04, clearProps: clearMotion },
        0,
      );
    });

    if (swapped) {
      transition.fromTo(
        ".comparison-swap-button svg, .comparison-versus svg",
        { rotation: 0, scale: 0.8 },
        { rotation: 180 * direction, scale: 1, duration: 0.44, clearProps: "transform" },
        0,
      );
    }
  }, { scope, dependencies: [firstId, secondId], revertOnUpdate: true });

  useGSAP(() => {
    if (!highlightDifferences || !canAnimate()) return;

    const highlighted = scope.current.querySelectorAll(".comparison-difference");
    if (!highlighted.length) return;

    const rtl = getComputedStyle(scope.current).direction === "rtl";
    gsap.fromTo(
      highlighted,
      {
        "--comparison-highlight-position": rtl ? "0%" : "100%",
        "--comparison-highlight-opacity": 0.46,
      },
      {
        "--comparison-highlight-position": rtl ? "100%" : "0%",
        "--comparison-highlight-opacity": 0,
        duration: 0.54,
        stagger: 0.015,
        ease: "power2.out",
        clearProps: "--comparison-highlight-position,--comparison-highlight-opacity",
      },
    );
  }, { scope, dependencies: [highlightDifferences, firstId, secondId], revertOnUpdate: true });
};

export default useComparisonMotion;
