import { useId, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import chevron from "../../assets/icons/arrow-down-01.svg";
import externalArrow from "../../assets/icons/podcasts/arrow.svg";
import useLocale from "../hooks/useLocale";

export default function CreatorCard({ member, featured = false }) {
  const { t, formatNumber } = useLocale();
  const titleId = useId();
  const detailsId = useId();
  const detailsRef = useRef(null);
  const chevronRef = useRef(null);
  const [expanded, setExpanded] = useState(false);
  const name = t(member.name);
  const profileAddress = "github.com/" + member.username;

  useGSAP(() => {
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 0.32;

    gsap.to(detailsRef.current, {
      height: expanded ? "auto" : 0,
      autoAlpha: expanded ? 1 : 0,
      duration,
      ease: "power2.inOut",
      overwrite: "auto",
    });
    gsap.to(chevronRef.current, {
      rotation: expanded ? 180 : 0,
      duration,
      ease: "power2.inOut",
      overwrite: "auto",
    });
  }, { dependencies: [expanded] });

  return (
    <article
      data-creator-card
      aria-labelledby={titleId}
      className={
        "group relative isolate min-w-0 overflow-hidden rounded-[1.65rem] border bg-bg-main p-2.5 shadow-sm transition-[border-color,box-shadow] duration-300 hover:border-primary/50 hover:shadow-[0_14px_35px_rgba(55,114,255,0.12)] dark:bg-bg-field " +
        (featured ? "border-primary/35 sm:grid sm:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] sm:gap-4 sm:p-3 lg:gap-8 lg:p-4" : "border-border")
      }
    >
      {featured && (
        <div aria-hidden="true" className="pointer-events-none absolute -end-24 -top-20 -z-10 size-72 rounded-full bg-primary/10 blur-3xl" />
      )}
      <div className={"relative isolate overflow-hidden rounded-[1.15rem] bg-[#192640] " + (featured ? "aspect-[4/3] sm:aspect-[5/4]" : "aspect-[16/11]")}>
        <img
          src={member.portrait}
          alt={t("عکس {name}", { name })}
          width={member.width}
          height={member.height}
          loading="lazy"
          className={"absolute inset-0 size-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.035] " + member.framing}
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#101625]/28 via-transparent to-transparent" />
      </div>

      <div className={"min-w-0 px-2.5 pt-4 pb-2.5 " + (featured ? "relative flex flex-col justify-center sm:py-5 sm:pe-5 lg:pe-8" : "sm:px-3")}>
        {featured && <span aria-hidden="true" className="mb-3 block h-1 w-10 rounded-full bg-account-yellow sm:mb-4" />}
        <h3 id={titleId} className={"font-black leading-tight text-title-black [overflow-wrap:anywhere] " + (featured ? "text-[clamp(1.65rem,3.8vw,3.1rem)]" : "text-xl sm:text-2xl")}>
          {name}
        </h3>

        <div className="mt-4 min-w-0 border-t border-border pt-2">
          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            aria-expanded={expanded}
            aria-controls={detailsId}
            aria-label={t("آدرس گیت‌هاب {name}", { name })}
            className="group/link flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-xl py-1.5 text-start text-sm font-bold text-text-dark outline-offset-2 hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-primary"
          >
            <span>{t("گیت‌هاب")}</span>
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-bg-field transition-colors group-hover/link:bg-primary/15 group-aria-expanded/link:bg-primary/15 dark:bg-bg-main">
              <img ref={chevronRef} src={chevron} alt="" className="size-4 brightness-0 dark:invert" />
            </span>
          </button>
          <div
            ref={detailsRef}
            id={detailsId}
            inert={!expanded}
            aria-hidden={!expanded}
            className="invisible h-0 min-w-0 overflow-hidden opacity-0"
          >
            <div className="pt-1.5">
              <a
                href={"https://" + profileAddress}
                target="_blank"
                rel="noreferrer"
                aria-label={t("پروفایل گیت‌هاب {name}", { name })}
                className="flex items-center justify-between gap-2 rounded-xl border border-primary/20 bg-primary/8 px-3 py-2.5 text-start text-xs font-semibold text-primary-hover transition-colors hover:bg-primary/15 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
              >
                <bdi dir="ltr" className="min-w-0 [overflow-wrap:anywhere]">{profileAddress}</bdi>
                <img src={externalArrow} alt="" className="size-3.5 shrink-0 rtl:-scale-x-100 dark:invert" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
