import { useId, useState } from "react";
import useLocale from "../hooks/useLocale";
import PodcastIcon from "./PodcastIcon";

const reactions = [
  { value: "like", label: "پسندیدن" },
  { value: "dislike", label: "نپسندیدن" },
];

const maxCommentLength = 400;

export default function PodcastFeedback({ feedback, onVote, onComment }) {
  const { t, formatNumber, formatDate } = useLocale();
  const commentId = useId();
  const [draft, setDraft] = useState("");

  const submitComment = (event) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    onComment(text);
    setDraft("");
  };

  return (
    <section aria-labelledby={commentId} className="min-w-0 rounded-2xl border border-border bg-bg-light p-3.5 sm:p-4 dark:bg-bg-field">
      <div role="group" aria-label={t("واکنش به اپیزود")} className="flex flex-wrap gap-2">
        {reactions.map(({ value, label }) => {
          const selected = feedback.vote === value;

          return (
            <button
              key={value}
              type="button"
              onClick={() => onVote(value)}
              aria-pressed={selected}
              className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-bg-main px-3 text-xs font-bold text-text-dark outline-offset-2 transition-colors hover:border-primary/60 focus-visible:outline-2 focus-visible:outline-primary aria-pressed:border-primary/55 aria-pressed:bg-primary/12 aria-pressed:text-primary-hover sm:gap-2"
            >
              <PodcastIcon name={value} className="size-4 dark:invert" />
              {t(label)}
              <span className="tabular-nums">{formatNumber(Number(selected))}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4">
        <PodcastIcon name="comment" className="size-4 dark:invert" />
        <h3 id={commentId} className="text-sm font-bold text-title-black">{t("دیدگاه‌ها")}</h3>
        <span aria-live="polite" className="rounded-full bg-bg-main px-2 py-0.5 text-xs font-bold text-text-muted">
          {formatNumber(feedback.comments.length)}
        </span>
      </div>

      <form onSubmit={submitComment} className="mt-3 flex flex-col gap-2">
        <label className="flex min-w-0 flex-col gap-1.5 text-xs font-semibold text-text-dark">
          {t("نظر شما")}
          <textarea
            dir="auto"
            value={draft}
            maxLength={maxCommentLength}
            rows={3}
            required
            onChange={(event) => setDraft(event.target.value)}
            placeholder={t("متن نظر خود را بنویسید")}
            className="min-h-21 w-full min-w-0 resize-y rounded-xl border border-border bg-bg-main p-3 text-base font-normal text-text-dark outline-offset-2 placeholder:text-text-muted focus-visible:outline-2 focus-visible:outline-primary"
          />
        </label>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span aria-hidden="true" className="text-xs text-text-muted">{formatNumber(draft.length)} / {formatNumber(maxCommentLength)}</span>
          <button
            type="submit"
            disabled={!draft.trim()}
            className="min-h-11 cursor-pointer rounded-full bg-[#295bcc] px-4 text-sm font-bold text-white outline-offset-2 transition-colors hover:bg-[#204cae] focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-55"
          >
            {t("ثبت دیدگاه")}
          </button>
        </div>
      </form>

      {feedback.comments.length > 0 ? (
        <ul className="mt-4 flex flex-col gap-2">
          {feedback.comments.map((comment) => (
            <li key={comment.id} className="min-w-0 rounded-xl border border-border bg-bg-main p-3">
              <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
                <strong className="text-text-dark">{t("شما")}</strong>
                <time dateTime={comment.date} className="text-text-muted">{formatDate(comment.date)}</time>
              </div>
              <p dir="auto" className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-text-dark [overflow-wrap:anywhere]">
                {comment.text}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 rounded-xl border border-dashed border-border px-3 py-3 text-sm text-text-muted">
          {t("هنوز نظری ثبت نشده.")}
        </p>
      )}
    </section>
  );
}
