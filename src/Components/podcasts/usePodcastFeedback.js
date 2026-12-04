import { useEffect, useState } from "react";

const storageKey = "hexora.podcasts.feedback.v1";
const emptyFeedback = { vote: null, comments: [] };

const readFeedback = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    return saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
  } catch {
    return {};
  }
};

const feedbackFor = (feedback, id) => {
  const saved = feedback[id];
  if (!Array.isArray(saved?.comments)) return emptyFeedback;
  return {
    vote: saved.vote === "like" || saved.vote === "dislike" ? saved.vote : null,
    comments: saved.comments.filter((comment) => typeof comment?.text === "string"),
  };
};

export default function usePodcastFeedback() {
  const [feedback, setFeedback] = useState(readFeedback);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(feedback));
    } catch {
      return;
    }
  }, [feedback]);

  const toggleVote = (id, vote) => {
    setFeedback((previous) => {
      const current = feedbackFor(previous, id);
      return { ...previous, [id]: { ...current, vote: current.vote === vote ? null : vote } };
    });
  };

  const addComment = (id, text) => {
    const date = new Date().toISOString();
    setFeedback((previous) => {
      const current = feedbackFor(previous, id);
      const comment = { id: current.comments.length + 1, text, date };
      return { ...previous, [id]: { ...current, comments: [comment, ...current.comments] } };
    });
  };

  return { getFeedback: (id) => feedbackFor(feedback, id), toggleVote, addComment };
}
