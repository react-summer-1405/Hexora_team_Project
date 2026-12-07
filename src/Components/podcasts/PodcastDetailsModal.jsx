import { useId, useRef } from "react";
import { createPortal } from "react-dom";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import useLocale from "../hooks/useLocale";
import { episodeTypes } from "./episodes";
import PodcastFeedback from "./PodcastFeedback";
import PodcastIcon from "./PodcastIcon";

const canAnimate = () => window.matchMedia("(prefers-reduced-motion: no-preference)").matches;

export default function PodcastDetailsModal({ episode, trigger, feedback, onVote, onComment, onClose }) {
  const { t, formatNumber } = useLocale();
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef(null);
  const panelRef = useRef(null);
  const backdropRef = useRef(null);
  const closeRef = useRef(null);
  const mediaRef = useRef(null);
  const entryMotion = useRef(null);
  const closing = useRef(false);
  const isVideo = episode.type === "video";

  const { contextSafe } = useGSAP(() => {
    const dialog = dialogRef.current;
    const media = mediaRef.current;
    const body = document.body;
    const wasLocked = body.classList.contains("overflow-hidden");

    dialog.showModal();
    body.classList.add("overflow-hidden");
    closeRef.current.focus({ preventScroll: true });

    if (canAnimate()) {
      entryMotion.current = gsap.timeline()
        .fromTo(backdropRef.current, { opacity: 0 }, { opacity: 1, duration: 0.27, ease: "power1.out" }, 0)
        .fromTo(panelRef.current, { opacity: 0.35, y: 30, scale: 0.985 }, {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.42,
          ease: "power3.out",
          clearProps: "transform,opacity",
        }, 0);
    }

    return () => {
      media?.pause();
      if (dialog.open) dialog.close();
      if (!wasLocked) body.classList.remove("overflow-hidden");
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    };
  }, { scope: dialogRef });

  const dismiss = () => {
    if (closing.current) return;

    closing.current = true;
    mediaRef.current?.pause();

    if (!canAnimate()) {
      onClose();
      return;
    }

    entryMotion.current?.kill();
    const playExit = contextSafe(() => {
      gsap.timeline({ onComplete: onClose })
        .to(panelRef.current, { opacity: 0, y: 18, scale: 0.99, duration: 0.22, ease: "power2.in" }, 0)
        .to(backdropRef.current, { opacity: 0, duration: 0.22, ease: "power1.in" }, 0);
    });
    playExit();
  };

  return createPortal(
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        event.preventDefault();
        dismiss();
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none items-end justify-items-center overflow-hidden border-0 bg-transparent text-text-dark open:grid sm:place-items-center sm:p-5 lg:p-8 [&::backdrop]:bg-transparent"
    >
      <div ref={backdropRef} onClick={dismiss} aria-hidden="true" className="absolute inset-0 bg-[#090d17]/75 backdrop-blur-md" />
      <div
        ref={panelRef}
        className="relative z-10 flex max-h-[calc(100dvh-0.75rem)] w-full max-w-[62rem] min-w-0 flex-col overflow-hidden rounded-t-[1.65rem] border border-border bg-bg-main shadow-[0_28px_90px_rgba(4,9,24,0.55)] sm:max-h-[calc(100dvh-2.5rem)] sm:rounded-[1.65rem] lg:max-h-[calc(100dvh-4rem)]"
      >
        <header className="flex shrink-0 items-start justify-between gap-3 border-b border-border px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-primary-hover">
              <PodcastIcon name={episode.type} className="size-4 dark:invert" />
              <span>{t(episodeTypes[episode.type])}</span>
              <span className="size-1 rounded-full bg-current" aria-hidden="true" />
              <span>{t(episode.category)}</span>
            </div>
            <h2 id={titleId} className="mt-1.5 text-xl leading-tight font-bold text-title-black [overflow-wrap:anywhere] sm:text-2xl">
              {t(episode.title)}
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            aria-label={t("بستن")}
            onClick={dismiss}
            className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-border bg-bg-field outline-offset-2 transition-colors hover:border-primary/60 focus-visible:outline-2 focus-visible:outline-primary"
          >
            <PodcastIcon name="close" className="size-5 dark:invert" />
          </button>
        </header>

        <div className="grid min-h-0 items-start gap-4 overflow-y-auto overscroll-contain px-3.5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:gap-5 sm:px-6 sm:pt-5 sm:pb-6 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div className="min-w-0">
            {isVideo ? (
              <video
                ref={mediaRef}
                dir="ltr"
                lang="en"
                src={episode.media}
                poster={episode.image}
                preload="metadata"
                controls
                playsInline
                aria-label={t("پخش ویدیو")}
                className="block aspect-video w-full rounded-2xl bg-[#101625] object-contain outline-offset-2 focus-visible:outline-2 focus-visible:outline-primary"
              />
            ) : (
              <div className="overflow-hidden rounded-2xl bg-[#101625]">
                <div className="relative aspect-[2/1] bg-[#192338]">
                  <img src={episode.image} alt="" width={960} height={540} className="absolute inset-0 size-full object-cover" />
                  <div className="absolute inset-0 bg-linear-to-t from-[#101625]/70 to-transparent" />
                  <span className="absolute start-3 bottom-3 grid size-11 place-items-center rounded-full bg-account-yellow">
                    <PodcastIcon name="wave" />
                  </span>
                </div>
                <div className="p-2.5 sm:p-3">
                  <audio
                    ref={mediaRef}
                    dir="ltr"
                    lang="en"
                    src={episode.media}
                    preload="metadata"
                    controls
                    aria-label={t("پخش صوت")}
                    className="block h-11 w-full min-w-0 outline-offset-1 focus-visible:outline-2 focus-visible:outline-account-yellow"
                  />
                </div>
              </div>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-text-muted">
              <span className="rounded-full border border-border px-2.5 py-1">{t("صدای انگلیسی")}</span>
              <span className="rounded-full border border-border px-2.5 py-1 tabular-nums">{t("{count} ثانیه", { count: formatNumber(episode.seconds) })}</span>
            </div>
            <p id={descriptionId} className="mt-3 text-sm leading-loose text-text-dark">{t(episode.description)}</p>
            <details className="mt-3 rounded-xl border border-border bg-bg-light px-3 dark:bg-bg-field">
              <summary className="cursor-pointer rounded-lg py-3 text-sm font-bold text-text-dark outline-offset-1 focus-visible:outline-2 focus-visible:outline-primary">
                {t("متن اپیزود")}
              </summary>
              <p className="pb-3 text-sm leading-loose text-text-dark">{t(episode.transcript)}</p>
            </details>
          </div>

          <PodcastFeedback feedback={feedback} onVote={onVote} onComment={onComment} />
        </div>
      </div>
    </dialog>,
    document.body,
  );
}
