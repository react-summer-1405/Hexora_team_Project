
import { useState } from "react";
import DateObject from "react-date-object";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import gregorian from "react-date-object/calendars/gregorian";
import gregorian_en from "react-date-object/locales/gregorian_en";
import { BookOpen, Paperclip, User } from "react-feather";

import HomeWorkModal from "./detailModals/homework/HomeWorkModal";
import StudentAPModal from "./detailModals/studentAP/StudentAPModal";
import FilesModal from "./detailModals/fileModal/FilesModal";
import Modal from "./Modal";

import { getSessionFileAndGroup } from "../../../core/services/dashboard/mySchedule/schedule";
import useLocale, { useApiQuery } from "../../../Components/hooks/useLocale";

const formatDate = (value, language) => {
  if (!value) return "-";

  const isPersian = language.toLowerCase().startsWith("fa");

  const date = new DateObject({
    date: value.slice(0, 10),
    format: "YYYY-MM-DD",
    calendar: gregorian,
    locale: gregorian_en,
  });

  if (isPersian) {
    return date
      .convert(persian, persian_fa)
      .format("dddd D MMMM YYYY");
  }

  return date.format("dddd, MMMM D, YYYY");
};

const ScheduleDetailModal = ({ isOpen, toggle, schedule, userId }) => {
  const { t, language, direction } = useLocale();

  const [homeWorkOpen, setHomeWorkOpen] = useState(false);
  const [fileOpen, setFileOpen] = useState(false);
  const [studentAPOpen, setStudentAPOpen] = useState(false);

  const sessionId = schedule?.id;

  console.log("sessionId",sessionId);
  

  const actions = [
    {
      key: "homeWork",
      label: t("بارگذاری تکالیف"),
      icon: BookOpen,
      className:
        "border-emerald-500 text-emerald-600 hover:bg-emerald-500 hover:text-white",
    },
    {
      key: "status",
      label: t("وضعیت حضور و غیاب دانشجو"),
      icon: User,
      className:
        "border-sky-500 text-sky-600 hover:bg-sky-500 hover:text-white",
    },
    {
      key: "files",
      label: t("فایل‌های جلسه"),
      icon: Paperclip,
      className:
        "border-amber-500 text-amber-600 hover:bg-amber-500 hover:text-white",
    },
  ];

  const openers = {
    homeWork: () => setHomeWorkOpen(true),
    files: () => setFileOpen(true),
    status: () => setStudentAPOpen(true),
  };

  const {
    data: detail = {},
    isLoading: isDetailLoading,
  } = useApiQuery({
    queryKey: ["course-groups-files", sessionId],
    queryFn: () => getSessionFileAndGroup(sessionId),
    enabled: isOpen && Boolean(sessionId),
  });

  const groupName = detail?.sessionTitle ?? "-"
  console.log("groupName",groupName);
  

  const info = schedule
    ? [
        { label: t("گروه"), value: groupName },
        {
          label: t("تاریخ"),
          value: formatDate(schedule.startDate, language),
        },
        { label: t("ساعت شروع"), value: schedule.startTime },
        { label: t("ساعت پایان"), value: schedule.endTime },
      ]
    : [];

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={toggle}
        title={t("جزئیات جلسه")}
        size="lg"
      >
        {schedule && (
          <div
            dir={direction}
            className="mb-5 grid grid-cols-1 gap-4 rounded-xl bg-bg-field p-4 sm:grid-cols-2"
          >
            {info.map((item) => (
              <div key={item.label}>
                <span className="block text-xs text-text-muted">
                  {item.label}
                </span>

                <span className="mt-1 block text-sm font-semibold text-text-dark">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        )}

        <h4 className="mb-6 text-sm font-bold text-text-dark">
          {t("مدیریت جلسه")}
        </h4>

        <div
          dir={direction}
          className="flex flex-col justify-between gap-3 md:flex-row"
        >
          {actions.map(({ key, label, icon: Icon, className }) => (
            <button
              key={key}
              type="button"
              onClick={openers[key]}
              className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg border bg-transparent px-4 py-2.5 text-sm font-medium transition-colors ${className}`}
            >
              <Icon size={16} />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </Modal>

      <FilesModal
        isOpen={fileOpen}
        toggle={() => setFileOpen(false)}
        files={detail?.sessionFileDtos}
        isLoading={isDetailLoading}
      />

      <HomeWorkModal
        isOpen={homeWorkOpen}
        group = {groupName}
        toggle={() => setHomeWorkOpen(false)}
        sessionId={sessionId}
        userId={userId}
      />

      <StudentAPModal
        isOpen={studentAPOpen}
        toggle={() => setStudentAPOpen(false)}
        sessionId={sessionId}
      />
    </>
  );
};

export default ScheduleDetailModal;
