import { Video } from "react-feather";
import Modal from "../../../pages/mySchedule/modals/Modal";
import useLocale from "../../hooks/useLocale";

export default function CourseSessionsModal({
  isOpen,
  onClose,
  course,
  sessions,
  onJoinSession,
}) {
  const { t } = useLocale();

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={course ? `${t("جلسات دوره")} — ${course.title}` : t("جلسات دوره")}
      size="lg"
    >
      {sessions.length === 0 ? (
        <p className="py-4 text-center text-sm text-text-muted">
          {t("جلسه‌ای برای این دوره ثبت نشده است.")}
        </p>
      ) : (
        <div className="max-h-[65vh] space-y-2.5 overflow-y-auto pe-1">
          {sessions.map((session, idx) => (
            <div
              key={session.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-bg-field p-3.5"
            >
              <div>
                <p className="text-sm font-bold text-text-dark">
                  {`${t("جلسه")} ${idx + 1} — ${session.courseTitle}`}
                </p>
                <p className="mt-1 text-xs text-text-muted" dir="ltr">
                  {session.dateKey} | {session.startTime} - {session.endTime}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onJoinSession(session, course?.courseId)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-medium text-white transition-opacity hover:opacity-90"
              >
                <Video size={14} />
                <span>{t("ورود به کلاس آنلاین")}</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </Modal>
  );
}
