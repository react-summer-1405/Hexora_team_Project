import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import useLocale from "../Components/hooks/useLocale";
import PodcastCard from "../Components/podcasts/PodcastCard";
import PodcastDetailsModal from "../Components/podcasts/PodcastDetailsModal";
import PodcastIcon from "../Components/podcasts/PodcastIcon";
import { episodes, episodeTypes } from "../Components/podcasts/episodes";
import usePodcastFeedback from "../Components/podcasts/usePodcastFeedback";

const featured = episodes[0];
const filters = [["all", "همهٔ اپیزودها"], ...Object.entries(episodeTypes)];
const canAnimate = () => window.matchMedia("(prefers-reduced-motion: no-preference)").matches;

export default function PodcastsPage() {
  const { t, formatNumber } = useLocale();
  const pageRef = useRef(null);
  const gridRef = useRef(null);
  const [filter, setFilter] = useState("all");
  const [active, setActive] = useState(null);
  const { getFeedback, toggleVote, addComment } = usePodcastFeedback();
  const visibleEpisodes = filter === "all" ? episodes : episodes.filter((episode) => episode.type === filter);

  const openEpisode = (episode, trigger) => setActive({ episode, trigger });

  useGSAP(() => {
    if (!canAnimate()) return;

    gsap.timeline({ defaults: { ease: "power3.out" } })
      .fromTo("[data-podcast-intro]", { y: 16, opacity: 0.35 }, {
        y: 0, opacity: 1, duration: 0.55, stagger: 0.07, clearProps: "transform,opacity",
      }, 0)
      .fromTo("[data-podcast-cover]", { scale: 1.055 }, {
        scale: 1, duration: 0.85, clearProps: "transform",
      }, 0);
  }, { scope: pageRef });

  useGSAP(() => {
    if (!canAnimate()) return;

    gsap.fromTo("[data-podcast-card]", { y: 12, opacity: 0.45 }, {
      y: 0, opacity: 1, duration: 0.42, stagger: 0.055, ease: "power2.out", clearProps: "transform,opacity",
    });
  }, { scope: gridRef, dependencies: [filter], revertOnUpdate: true });

  return (
    <div ref={pageRef} className="mx-auto w-full max-w-[88rem] px-2.5 pt-1.5 text-start min-[420px]:px-4 sm:px-7 sm:pt-6 lg:px-11">
      <section
        aria-labelledby="podcast-title"
        className="relative isolate overflow-hidden rounded-[1.65rem] bg-[#101625] text-white shadow-[0_20px_44px_rgba(16,22,37,0.12)] sm:rounded-[2rem]"
      >
        <div aria-hidden="true" className="pointer-events-none absolute -start-24 -top-32 -z-10 size-96 rounded-full bg-primary/25 blur-[100px]" />
        <div className="grid p-2.5 sm:p-4 lg:grid-cols-[minmax(0,0.94fr)_minmax(0,1.06fr)]">
          <div className="flex min-w-0 flex-col items-start justify-center gap-4 px-3 py-6 sm:gap-5 sm:px-6 sm:py-8 lg:px-8 lg:py-10 xl:px-11">
            <div data-podcast-intro className="inline-flex items-center gap-2 text-sm font-bold text-white/85 ltr:tracking-wide">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-account-yellow">
                <PodcastIcon name="wave" className="size-4" />
              </span>
              {t("آکادمی بحر")}
            </div>
            <h1 data-podcast-intro id="podcast-title" className="text-[clamp(2.15rem,5.2vw,5rem)] leading-[1.1] font-black text-balance ltr:tracking-[-0.06em]">
              {t("پادکست بحر")}
            </h1>
            <p data-podcast-intro className="max-w-[35ch] text-base leading-relaxed text-[#cbd6ef] sm:text-lg sm:leading-loose">
              {t("اپیزودهای کوتاه دربارهٔ طراحی محصول، برنامه‌نویسی و هوش مصنوعی.")}
            </p>
            <button
              data-podcast-intro
              type="button"
              aria-haspopup="dialog"
              onClick={(event) => openEpisode(featured, event.currentTarget)}
              className="mt-1 inline-flex min-h-12 max-w-full cursor-pointer items-center gap-2.5 rounded-full bg-account-yellow px-4 py-2.5 text-start text-sm font-bold text-[#101625] outline-offset-4 transition-[background-color,box-shadow] hover:bg-[#ffe76a] hover:shadow-[0_0_26px_rgba(255,222,55,0.24)] focus-visible:outline-2 focus-visible:outline-account-yellow sm:px-5"
            >
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#101625]/10">
                <PodcastIcon name="play" className="size-4" />
              </span>
              {t("مشاهدهٔ اپیزود ویژه")}
            </button>
          </div>

          <figure className="relative isolate min-h-42 overflow-hidden rounded-[1.15rem] border border-white/10 bg-[#151d30] min-[420px]:min-h-54 md:min-h-70 lg:min-h-94">
            <img
              data-podcast-cover
              src={featured.image}
              alt=""
              width={960}
              height={540}
              fetchPriority="high"
              className="absolute inset-0 -z-10 size-full object-cover"
            />
            <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-[#090e18]/95 via-[#090e18]/10 to-[#090e18]/25" />
            <figcaption className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-2 p-3.5 sm:p-5">
              <div className="min-w-0">
                <p className="text-xs font-bold text-account-yellow">{t("اپیزود ویژه")}</p>
                <p className="mt-1 text-base leading-snug font-bold text-white sm:text-xl">{t(featured.title)}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#101625]/70 px-2.5 py-1.5 text-xs font-medium text-white backdrop-blur-sm">
                <PodcastIcon name="video" className="size-3.5 brightness-0 invert" />
                {t("{count} ثانیه", { count: formatNumber(featured.seconds) })}
              </span>
            </figcaption>
          </figure>
        </div>
      </section>

      <section aria-labelledby="episodes-title" className="mt-9 sm:mt-12 lg:mt-15">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4 pb-4 sm:pb-5">
          <div className="min-w-0">
            <h2 id="episodes-title" className="text-2xl leading-tight font-black text-title-black sm:text-3xl ltr:tracking-tight">{t("اپیزودها")}</h2>
            <p aria-live="polite" className="mt-1.5 text-sm text-text-muted">
              {t(visibleEpisodes.length === 1 ? "یک اپیزود" : "{count} اپیزود", { count: formatNumber(visibleEpisodes.length) })}
            </p>
          </div>
          <div role="group" aria-label={t("نوع اپیزود")} className="inline-flex max-w-full flex-wrap gap-0.5 rounded-[1.45rem] border border-border bg-bg-field p-1 sm:rounded-full">
            {filters.map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
                className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-xs font-bold text-text-muted outline-offset-1 transition-colors hover:text-title-black focus-visible:outline-2 focus-visible:outline-primary aria-pressed:bg-[#19243a] aria-pressed:text-white sm:px-3.5 sm:text-sm dark:aria-pressed:bg-[#dce7ff] dark:aria-pressed:text-[#101625]"
              >
                {value !== "all" && <PodcastIcon name={value} className={filter === value ? "size-4 brightness-0 invert dark:invert-0" : "size-4 dark:invert"} />}
                {t(label)}
              </button>
            ))}
          </div>
        </div>

        <ul ref={gridRef} className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          {visibleEpisodes.map((episode) => <PodcastCard key={episode.id} episode={episode} onOpen={openEpisode} />)}
        </ul>
      </section>

      {active && (
        <PodcastDetailsModal
          key={active.episode.id}
          episode={active.episode}
          trigger={active.trigger}
          feedback={getFeedback(active.episode.id)}
          onVote={(vote) => toggleVote(active.episode.id, vote)}
          onComment={(comment) => addComment(active.episode.id, comment)}
          onClose={() => setActive(null)}
        />
      )}
    </div>
  );
}
