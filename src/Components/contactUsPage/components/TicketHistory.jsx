import useLocale from "../../hooks/useLocale";
import { MessageSquare, Clock } from "react-feather";
import DateObject from "react-date-object";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import Button from "../../common/Button";
import eye from "../../../assets/icons/eye.svg";
import { useMyAllTickets } from "../../hooks/useTicket";
import TicketHistoryPending from "./pending/TicketHistoryPending";
import PaginationBox from "../../common/Pagination";
import { useState } from "react";

const formatDate = (date, language, locale) => {
  if (!date) return "-";

  if (language === "en") return new Date(date).toLocaleString(locale, { dateStyle: "medium", timeStyle: "short" });

  return new DateObject({
    date: new Date(date),
    calendar: persian,
    locale: persian_fa,
  }).format("D MMMM YYYY - HH:mm");
};

const pageSize = 5;

const TicketHistory = ({ onSelectTicket }) => {
  const { t, language, locale } = useLocale();
  const [page, setPage] = useState(1);

  const { data: tickets=[], isLoading, isError } = useMyAllTickets();

  const totalPages = Math.ceil(tickets.length / pageSize);
  const safePage = Math.min(page, totalPages);

  const pageItems = tickets.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );

  if (isLoading) {
    return <TicketHistoryPending />;
  }

  if (isError) {
    return (
      <p className="rounded-lg bg-danger/10 p-4 text-center text-sm text-danger">
        {t("دریافت لیست تیکت‌ها ناموفق بود.")}
      </p>
    );
  }

  if (!tickets?.length) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-border bg-bg-main p-10">
        <MessageSquare size={35} className="text-text-muted" />
        <p className="text-sm text-text-muted">{t("هنوز هیچ تیکتی ثبت نکرده‌اید.")}</p>
      </div>
    );
  }

  return (
    <>
      <div className="w-full space-y-4" >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-text-dark">{t("تیکت‌های من")}</h3>

          <span className="rounded-lg bg-primary/10 px-3 py-1 text-xs text-primary">
            {tickets.length} {t("تیکت")}
          </span>
        </div>

        <div className="space-y-3">
          {pageItems.map((ticket) => (
            <div
              key={ticket.id}
              className="flex cursor-default flex-col gap-4 rounded-xl border border-border bg-bg-main p-4 transition hover:border-primary/50 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 flex-1 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="font-semibold text-text-dark">
                    {ticket.problem || t("بدون عنوان")}
                  </h4>

                  <span
                    className={`rounded-md px-2 py-1 text-xs font-medium ${
                      ticket.isDone
                        ? "bg-danger/10 text-danger"
                        : "bg-primary/10 text-primary"
                    }`}
                  >
                    {ticket.isDone ? t("بسته شده") : t("فعال")}
                  </span>
                </div>

                <p className="line-clamp-2 break-words text-sm text-text-muted">
                  {ticket.describe || t("بدون توضیحات")}
                </p>

                <div className="flex items-center gap-2 text-xs text-text-muted">
                  <Clock size={14} />
                  <span>{formatDate(ticket.insetDate, language, locale)}</span>
                </div>
              </div>

              <Button
                content={t("مشاهده گفتگو")}
                icon={eye}
                color="bg-primary"
                textColor="text-text-white"
                textSize="text-xs"
                customStyle="px-3 py-2 hover:shadow-none hover:opacity-90 shrink-0"
                onClick={() => onSelectTicket(ticket.id)}
              />
            </div>
          ))}
        </div>
      </div>
      <PaginationBox
        page={safePage}
        setPage={setPage}
        totalPages={totalPages}
        isPending={false}
      />{" "}
    </>
  );
};

export default TicketHistory;
