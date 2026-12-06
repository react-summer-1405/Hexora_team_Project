export const buildMeetingRoomId = (courseId, sessionId) => {
  const safeCourse = String(courseId ?? "general").trim() || "general";
  const safeSession = String(sessionId ?? "default").trim() || "default";
  return `hexora_c_${safeCourse}_s_${safeSession}`;
};

export const buildMeetingShareUrl = (courseId, sessionId) => {
  const url = new URL(window.location.href);
  url.pathname = "/dashboard/online-classes";
  url.searchParams.set("courseId", String(courseId ?? ""));
  url.searchParams.set("sessionId", String(sessionId ?? ""));
  return url.toString();
};
