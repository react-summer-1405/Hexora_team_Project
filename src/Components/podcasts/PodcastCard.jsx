import { useId } from "react";
import useLocale from "../hooks/useLocale";
import { episodeTypes } from "./episodes";
import PodcastIcon from "./PodcastIcon";

export default function PodcastCard({ episode, onOpen }) {
  const { t, formatNumber } = useLocale();
  const titleId = useId();

  return (
    <li data-podcast-card className="min-w-0">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-labelledby={titleId}
        onClick={(event) => onOpen(episode, event.currentTarget)}
        className="group flex h-full w-full min-w-0 cursor-pointer flex-col rounded-[1.4rem] border border-border bg-bg-main p-2 text-start outline-offset-4 transition-[border-color,box-shadow] duration-300 hover:border-primary/55 hover:shadow-[0_12px_28px_rgba(55,114,255,0.12)] focus-visible:outline-2 focus-visible:outline-primary dark:bg-bg-field"
      >
        <span className="relative block aspect-[16/10] w-full overflow-hidden rounded-[1rem] bg-[#192338]">
          <img
            src={episode.image}
            alt=""
            width={960}
            height={540}
            loading="lazy"
            className="absolute inset-0 size-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
          />
          <span className="absolute inset-0 bg-linear-to-t from-[#101624]/65 via-transparent to-[#101624]/15" />
          <span className="absolute start-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#101624]/80 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
            <PodcastIcon name={episode.type} className="size-3.5 brightness-0 invert" />
            {t(episodeTypes[episode.type])}
          </span>
          <span className="absolute end-2.5 bottom-2.5 rounded-full bg-[#101624]/85 px-2.5 py-1 text-xs font-medium text-white tabular-nums">
            {t("{count} ثانیه", { count: formatNumber(episode.seconds) })}
          </span>
        </span>

        <span className="flex flex-1 flex-col items-start gap-2 px-2.5 pt-4 pb-2.5">
          <span className="text-xs font-bold text-primary-hover">{t(episode.category)}</span>
          <span id={titleId} className="text-lg leading-snug font-bold text-title-black [overflow-wrap:anywhere]">
            {t(episode.title)}
          </span>
          <span className="text-sm leading-relaxed text-text-muted [overflow-wrap:anywhere]">
            {t(episode.description)}
          </span>
          <span className="mt-auto flex w-full items-center justify-between gap-2 pt-2 text-xs font-bold text-text-dark">
            {t("مشاهدهٔ اپیزود")}
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-bg-field transition-colors group-hover:bg-primary/15 dark:bg-bg-main">
              <PodcastIcon name="arrow" className="size-4 rtl:-scale-x-100 dark:invert" />
            </span>
          </span>
        </span>
      </button>
    </li>
  );
}
