import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { Link } from "react-router-dom";
import mark from "../assets/icons/Untitled-1.svg";
import chevron from "../assets/icons/arrow-down-01.svg";
import arrow from "../assets/icons/podcasts/arrow.svg";
import book from "../assets/icons/details/book.svg";
import compare from "../assets/icons/Arrows_Reload.svg";
import headphones from "../assets/icons/podcasts/audio.svg";
import useLocale from "../Components/hooks/useLocale";
import CreatorCard from "../Components/creators/CreatorCard";
import { members } from "../Components/creators/members";

const portraitOffsets = [
  "translate-y-5 ltr:-rotate-8 rtl:rotate-8",
  "z-10 -translate-y-2 scale-105 border-primary/60",
  "translate-y-5 ltr:rotate-8 rtl:-rotate-8",
];

const [featuredMember, ...otherMembers] = members;
const heroMembers = [otherMembers[0], featuredMember, otherMembers[1]];

const platformLinks = [
  { path: "/courses", title: "دوره‌های آکادمی", detail: "مسیر آموزشی مناسب خودت را پیدا کن.", icon: book },
  { path: "/compare", title: "مقایسه دوره‌ها", detail: "سطح، زمان و ظرفیت دو دوره را کنار هم ببین.", icon: compare },
  { path: "/podcasts", title: "پادکست‌ها", detail: "اپیزودهای کوتاه صوتی و ویدیویی آکادمی.", icon: headphones },
];

export default function CreatorsPage() {
  const { t } = useLocale();
  const pageRef = useRef(null);
  const rosterRef = useRef(null);
  const platformRef = useRef(null);

  useGSAP(() => {
    const media = gsap.matchMedia();
    const select = gsap.utils.selector(pageRef);

    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.timeline({ defaults: { ease: "power3.out" } })
        .from(select("[data-creator-intro]"), {
          opacity: 0,
          y: 18,
          duration: 0.6,
          stagger: 0.08,
          clearProps: "transform,opacity",
        }, 0)
        .from(select("[data-creator-portrait]"), {
          opacity: 0,
          y: 22,
          scale: 0.94,
          duration: 0.7,
          stagger: 0.09,
          clearProps: "transform,opacity",
        }, 0.12);

      gsap.from(select("[data-creator-card]"), {
        opacity: 0.35,
        y: 18,
        duration: 0.46,
        stagger: 0.08,
        ease: "power2.out",
        clearProps: "transform,opacity",
        scrollTrigger: { trigger: rosterRef.current, start: "top 90%", once: true },
      });

      gsap.from(select("[data-team-platform-link]"), {
        opacity: 0.4,
        y: 14,
        duration: 0.42,
        stagger: 0.08,
        ease: "power2.out",
        clearProps: "transform,opacity",
        scrollTrigger: { trigger: platformRef.current, start: "top 88%", once: true },
      });
    });

    return () => media.revert();
  }, { scope: pageRef });

  return (
    <div ref={pageRef} className="mx-auto w-full max-w-[84rem] px-2.5 pt-1.5 text-start min-[420px]:px-4 sm:px-7 sm:pt-6 lg:px-11">
      <section
        aria-labelledby="creators-title"
        className="relative isolate overflow-hidden rounded-[1.75rem] bg-surface-navy text-white shadow-[0_20px_48px_rgba(16,22,37,0.15)] sm:rounded-[2rem]"
      >
        <div aria-hidden="true" className="pointer-events-none absolute -start-24 -top-24 -z-10 size-96 rounded-full bg-primary/32 blur-[105px]" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_center,rgba(146,180,255,0.17)_1px,transparent_1px)] bg-size-[20px_20px] [mask-image:linear-gradient(to_bottom,black,transparent_87%)]" />

        <div className="grid min-w-0 items-center gap-5 px-5 pt-7 pb-10 sm:gap-7 sm:px-9 sm:pt-10 sm:pb-12 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-10 lg:px-13 lg:py-15">
          <div className="flex min-w-0 flex-col items-start">
            <div data-creator-intro className="mb-3 inline-flex items-center gap-2.5 text-sm font-bold text-[#d7e4ff]">
              <span className="grid size-9 shrink-0 place-items-center rounded-full border border-primary/30 bg-primary/12">
                <img src={mark} alt="" className="size-5" />
              </span>
              {t("آکادمی بحر")}
            </div>
            <h1 data-creator-intro id="creators-title" className="max-w-full text-[clamp(3.05rem,10vw,7.5rem)] leading-[0.96] font-black tracking-[-0.085em] text-white">
              <bdi dir="ltr" lang="en" className="font-sans">Hexora<span aria-hidden="true" className="text-account-yellow">.</span></bdi>
            </h1>
            <p data-creator-intro className="mt-4 text-base leading-relaxed text-[#c8d6f2] sm:mt-5 sm:text-lg">
              {t("تیم سازندهٔ این پلتفرم آموزشی")}
            </p>
            <a
              data-creator-intro
              href="#hexora-members"
              className="mt-5 inline-flex min-h-11 items-center gap-2.5 rounded-full bg-account-yellow px-4 py-2.5 text-sm font-bold text-[#101625] outline-offset-4 transition-colors hover:bg-[#ffe97a] focus-visible:outline-2 focus-visible:outline-account-yellow sm:mt-6"
            >
              {t("آشنایی با تیم")}
              <img src={chevron} alt="" className="size-4 shrink-0 brightness-0" />
            </a>
          </div>

          <div aria-hidden="true" className="relative isolate mx-auto grid w-full max-w-[31rem] grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)_minmax(0,1fr)] items-center gap-2 px-1 py-5 sm:gap-3 sm:px-2">
            <div className="absolute inset-x-[8%] inset-y-[16%] -z-10 rounded-full border border-primary/30 bg-primary/12 shadow-[0_0_65px_rgba(55,114,255,0.24)]" />
            {heroMembers.map((member, index) => (
              <div
                key={member.username}
                data-creator-portrait
                className={"min-w-0 border border-white/20 bg-[#172238] p-1.5 shadow-[0_16px_30px_rgba(0,0,0,0.35)] rounded-xl sm:rounded-2xl " + portraitOffsets[index]}
              >
                <img
                  src={member.portrait}
                  alt=""
                  width={member.width}
                  height={member.height}
                  className={"block aspect-[4/5] w-full rounded-lg bg-[#222f4a] object-cover sm:rounded-xl " + member.framing}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section ref={rosterRef} id="hexora-members" aria-labelledby="creators-members-title" className="mt-9 scroll-mt-24 sm:mt-12 lg:mt-15">
        <div className="mb-5 flex items-center gap-3 sm:mb-7">
          <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full bg-primary ring-4 ring-primary/12" />
          <h2 id="creators-members-title" className="text-2xl font-black text-title-black sm:text-3xl ltr:tracking-tight">
            {t("اعضای تیم")}
          </h2>
          <span aria-hidden="true" className="h-px flex-1 bg-border" />
        </div>
        <div className="mx-auto max-w-[58rem]">
          <div className="mx-auto w-full max-w-[46rem]">
            <CreatorCard member={featuredMember} featured />
          </div>
          <div aria-hidden="true" className="relative mx-auto hidden h-8 w-1/2 border-b border-primary/35 sm:block">
            <span className="absolute inset-y-0 start-1/2 w-px bg-primary/35" />
            <span className="absolute -bottom-1 -start-1 size-2 rounded-full bg-primary" />
            <span className="absolute -bottom-1 -end-1 size-2 rounded-full bg-primary" />
          </div>
          <div className="mt-4 grid items-start gap-4 sm:grid-cols-2 sm:gap-5">
            {otherMembers.map((member) => <CreatorCard key={member.username} member={member} />)}
          </div>
        </div>
      </section>

      <section ref={platformRef} aria-labelledby="team-platform-title" className="relative isolate mt-10 overflow-hidden rounded-[1.75rem] bg-surface-navy p-4 text-white shadow-[0_20px_44px_rgba(16,22,37,0.14)] sm:mt-14 sm:p-7 lg:mt-16 lg:p-9">
        <div aria-hidden="true" className="pointer-events-none absolute -end-20 -top-24 -z-10 size-80 rounded-full bg-primary/35 blur-[94px]" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_center,rgba(146,180,255,0.16)_1px,transparent_1px)] bg-size-[22px_22px] [mask-image:linear-gradient(to_top,black,transparent)]" />
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 sm:mb-5">
          <h2 id="team-platform-title" className="text-xl font-black text-white sm:text-3xl ltr:tracking-tight">
            {t("بخش‌های پلتفرم")}
          </h2>
          <Link to="/contactUs" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 px-3.5 py-2 text-sm font-bold text-[#e2ecff] outline-offset-2 transition-colors hover:border-primary/70 hover:bg-primary/20 focus-visible:outline-2 focus-visible:outline-account-yellow">
            {t("ارتباط با آکادمی")}
            <img src={arrow} alt="" className="size-4 shrink-0 brightness-0 invert rtl:-scale-x-100" />
          </Link>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-3 sm:gap-3.5">
          {platformLinks.map(({ path, title, detail, icon }) => (
            <Link
              key={path}
              to={path}
              data-team-platform-link
              className="group flex min-w-0 flex-col gap-3 rounded-2xl border border-white/12 bg-white/7 p-3.5 outline-offset-2 transition-colors hover:border-primary/65 hover:bg-primary/17 focus-visible:outline-2 focus-visible:outline-account-yellow sm:p-4"
            >
              <span className="flex items-center justify-between gap-2">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-primary/35 bg-primary/18">
                  <img src={icon} alt="" className="size-5 brightness-0 invert" />
                </span>
                <img src={arrow} alt="" className="size-4 shrink-0 brightness-0 invert rtl:-scale-x-100" />
              </span>
              <span className="min-w-0">
                <strong className="block text-base font-bold text-white">{t(title)}</strong>
                <span className="mt-1 block text-sm leading-relaxed text-[#c2d0eb]">{t(detail)}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
