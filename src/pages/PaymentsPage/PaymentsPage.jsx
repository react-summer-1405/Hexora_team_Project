import useLocale, { useApiText } from "../../Components/hooks/useLocale";
import { useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocalizedQuery } from "../../Components/hooks/useLocale";
import { Skeleton } from "@heroui/react";
import { getMyCourses } from "../../core/services/dashboard/myCourses.api";
import {
  paymentStepOne,
  paymentStepTwo,
} from "../../core/services/dashboard/payment.api";

const LAST_PAYING_RESERVE_KEY = "active_payment_reserve_id";

const paymentCoursesKey = ["payments", "myCourses"];

const myCoursesParams = { PageNumber: 1, RowsOfPage: 100 };

const paidText = "پرداخت شده";
const unpaidText = "پرداخت نشده";

export default function PaymentsPage() {
  const { t, apiMessage, formatNumber } = useLocale();
  const apiText = useApiText();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  const urlStatus = (searchParams.get("Status") ?? "").toUpperCase();

  const [reserveId, setReserveId] = useState(null);
  const [paymentLink, setPaymentLink] = useState("");
  const [authorityCode, setAuthorityCode] = useState(
    () => searchParams.get("Authority") ?? "",
  );
  const [statusMessage, setStatusMessage] = useState(() =>
    urlStatus === "OK"
      ? { key: "بازگشت از درگاه با وضعیت OK انجام شد. اکنون «تایید نهایی پرداخت» را بزنید." }
      : urlStatus === "NOK"
        ? { key: "پرداخت در درگاه لغو یا ناموفق بود." }
        : null,
  );
  const [isError, setIsError] = useState(() => urlStatus === "NOK");
  const [isPaymentCompleted, setIsPaymentCompleted] = useState(false);
  const localizedStatus = statusMessage && apiMessage(statusMessage.message, statusMessage.key);

  const {
    data,
    isLoading: isLoadingReserves,
    isError: isListError,
    refetch,
  } = useLocalizedQuery({
    queryKey: paymentCoursesKey,
    queryFn: () => getMyCourses(myCoursesParams),
  });

  const reserves = data?.listOfMyCourses ?? [];

  const savedReserveId = localStorage.getItem(LAST_PAYING_RESERVE_KEY);
  const payableReserves = reserves.filter(
    (item) => item.paymentStatus === unpaidText,
  );
  const defaultReserveId =
    (
      payableReserves.find((item) => item.reserveId === savedReserveId) ??
      payableReserves[0]
    )?.reserveId ?? "";

  const currentReserveId = reserveId ?? defaultReserveId;
  const activeReserveId = currentReserveId.trim();
  const selectedReserve = reserves.find(
    (item) => item.reserveId === activeReserveId,
  );

  const stepOne = useMutation({
    mutationFn: paymentStepOne,

    onSuccess: (res) => {
      setPaymentLink(res?.link || "");
      setStatusMessage({
        message: res?.message,
        key: "لینک پرداخت با موفقیت آماده شد. وارد درگاه شوید و پس از بازگشت مرحله دوم را بزنید.",
      });
    },

    onError: (err) => {
      const status = err?.response?.status;
      const serverMsg = err?.response?.data?.message;
      setIsError(true);
      setStatusMessage({
        message: serverMsg,
        key: status === 500 ? "خطای داخلی سرور رخ داد." : "خطا در دریافت لینک مرحله اول پرداخت.",
        formatKey: status === 500 ? "{message} (کد {code} از سمت سرور)" : null,
        code: status,
      });
    },
  });

  const stepTwo = useMutation({
    mutationFn: ({ reserveId, authority }) =>
      paymentStepTwo(reserveId, authority),
    onSuccess: (res) => {
      localStorage.removeItem(LAST_PAYING_RESERVE_KEY);
      setReserveId(null);
      setPaymentLink("");
      setIsPaymentCompleted(true);
      setAuthorityCode("");
      setSearchParams({});
      setStatusMessage({
        message: res?.message,
        key: "پرداخت دوره با موفقیت تایید و تکمیل شد.",
      });
      queryClient.invalidateQueries({ queryKey: paymentCoursesKey });
    },

    onError: (err) => {
      console.log("StepTwo error:", err?.response?.status, err?.response?.data);
      const status = err?.response?.status;
      const serverMsg = err?.response?.data?.message;
      setIsError(true);
      setStatusMessage({
        message: serverMsg,
        key: status === 500 ? "خطای داخلی سرور رخ داد." : "خطا در تایید مرحله دوم پرداخت.",
        formatKey: status === 500 ? "{message} (کد {code} در StepTwoToPay)" : null,
        code: status,
      });
    },
  });

  const handleSelectReserve = (item) => {
    setReserveId(item.reserveId);
    localStorage.setItem(LAST_PAYING_RESERVE_KEY, item.reserveId);
    setPaymentLink("");
    setStatusMessage(null);
    setIsError(false);
    setIsPaymentCompleted(false);
  };

  const handleStepOne = () => {
    if (!activeReserveId) {
      setIsError(true);
      setStatusMessage({ key: "ابتدا یک دوره قابل پرداخت را از لیست انتخاب کنید." });
      return;
    }

    if (selectedReserve && selectedReserve.paymentStatus !== unpaidText) {
      setIsError(true);
      setStatusMessage({ key: "این رزرو قابل پرداخت نیست یا قبلاً پرداخت شده است." });
      return;
    }

    localStorage.setItem(LAST_PAYING_RESERVE_KEY, activeReserveId);
    setIsError(false);
    setStatusMessage(null);
    setPaymentLink("");
    stepOne.mutate(activeReserveId);
  };

  const handleStepTwo = () => {
    const authority = authorityCode.trim();

    if (!activeReserveId) {
      setIsError(true);
      setStatusMessage({ key: "شناسه رزرو معتبر نیست." });
      return;
    }

    if (urlStatus === "NOK") {
      setIsError(true);
      setStatusMessage({ key: "پرداخت در درگاه لغو یا ناموفق بود." });
      return;
    }

    if (!authority) {
      setIsError(true);
      setStatusMessage({
        key: "ابتدا پرداخت را در درگاه انجام دهید تا کد Authority ثبت شود.",
      });
      return;
    }

    setIsError(false);
    setStatusMessage(null);

    stepTwo.mutate({ reserveId: activeReserveId, authority });
  };

  return (
    <div
      className="flex w-full min-w-0 flex-col gap-6 rounded-[24px] bg-bg-light p-4 text-start text-text-dark md:p-6"
      
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-bold text-text-dark">{t("پرداخت دوره‌ها")}</h2>
          <p className="text-xs text-text-muted">
            {t("دوره تاییدشده را انتخاب کنید، لینک درگاه را بگیرید و پس از بازگشت تایید نهایی را بزنید.")}
          </p>
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          className="rounded-full border border-border px-4 py-1.5 text-xs font-medium text-text-dark transition-colors hover:border-primary hover:text-primary"
        >
          {t("بروزرسانی لیست رزروها")}
        </button>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-text-dark">
            {t("۱. انتخاب دوره از رزروهای شما")}
          </h3>
          {selectedReserve && (
            <span className="rounded-full bg-primary/15 px-3 py-1 text-xs font-bold text-primary">
              {t("انتخاب‌شده:")} {selectedReserve.courseTitle}
            </span>
          )}
        </div>

        {isLoadingReserves ? (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <Skeleton key={idx} className="h-24 w-full rounded-2xl">
                <div className="h-24 w-full rounded-2xl bg-default-200" />
              </Skeleton>
            ))}
          </div>
        ) : reserves.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-5 text-center text-xs text-text-muted">
            {isListError ? t("دریافت لیست رزروها ناموفق بود.") : t("رزروی یافت نشد.")}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {reserves.map((item, index) => {
              const resId = item.reserveId ?? "";
              const isAlreadyPaid = item.paymentStatus === paidText;
              const isPayable =
                item.paymentStatus === unpaidText && Boolean(resId);
              const isSelected = activeReserveId === resId && isPayable;

              return (
                <button
                  key={resId || `reserve-${index}`}
                  type="button"
                  disabled={!isPayable}
                  onClick={() => handleSelectReserve(item)}
                  className={`flex flex-col justify-between gap-3 rounded-2xl border p-4 text-start transition-all ${
                    isSelected
                      ? "border-primary bg-primary/10 ring-1 ring-primary"
                      : isPayable
                        ? "border-border bg-bg-dark/40 hover:border-primary/60"
                        : "cursor-not-allowed border-border/60 bg-bg-dark/20 opacity-65"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="line-clamp-2 text-sm font-bold text-text-dark">
                      {item.courseTitle || t("دوره")}
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        isAlreadyPaid
                          ? "bg-blue-500/15 text-blue-400"
                          : isPayable
                            ? "bg-emerald-500/15 text-emerald-400"
                            : "bg-red-500/15 text-red-400"
                      }`}
                    >
                      {isAlreadyPaid
                        ? t("پرداخت شده")
                        : isPayable
                          ? t("تایید شده (قابل پرداخت)")
                          : apiText(item.paymentStatus || "نامشخص")}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-text-muted">
                    <span>{t("مدرس:")} {item.fullName || "—"}</span>
                    <span className="font-mono text-[10px] opacity-80">
                      {resId ? `${resId.slice(0, 8)}...` : "—"}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        <div className="mt-1 flex flex-col gap-1.5">
          <label className="text-xs font-medium text-text-muted">
            {t("شناسه رزرو فعال (ReserveId)")}
          </label>
          <input
            type="text"
            value={currentReserveId}
            onChange={(e) => setReserveId(e.target.value)}
            placeholder={t("با انتخاب دوره تاییدشده خودکار پر می‌شود")}
            dir="ltr"
            className="w-full rounded-2xl border border-border bg-bg-light px-4 py-2.5 text-end font-mono text-xs text-text-dark outline-none focus:border-primary"
          />
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-bg-light p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-bold text-text-dark">
              {t("۲. مرحله اول: دریافت لینک درگاه پرداخت")}
            </span>
            <span className="text-[11px] text-text-muted">
              {t("ایجاد تراکنش و دریافت لینک پرداخت برای رزرو انتخاب‌شده")}
            </span>
          </div>

          <button
            type="button"
            disabled={!activeReserveId || stepOne.isPending}
            onClick={handleStepOne}
            className="rounded-full bg-primary px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {stepOne.isPending ? t("در حال دریافت لینک...") : t("دریافت لینک پرداخت")}
          </button>
        </div>

        {paymentLink && (
          <div className="mt-1 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/30 bg-primary/10 p-3">
            <span
              dir="ltr"
              className="break-all text-end font-mono text-xs text-text-dark"
            >
              {paymentLink}
            </span>
            <a
              href={paymentLink}
              target="_blank"
              rel="noreferrer"
              className="shrink-0 rounded-full bg-primary px-4 py-1.5 text-xs font-bold text-white hover:bg-primary-hover"
            >
              {t("ورود به درگاه")}
            </a>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-bg-light p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-bold text-text-dark">
              {t("۳. مرحله دوم: تایید نهایی پرداخت")}
            </span>
            <span className="text-[11px] text-text-muted">
              {t("پس از بازگشت از درگاه، کد Authority خودکار پر می‌شود و می‌توانید تایید نهایی را بزنید")}
            </span>
          </div>

          <button
            type="button"
            disabled={!activeReserveId || stepTwo.isPending}
            onClick={handleStepTwo}
            className="rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {stepTwo.isPending ? t("در حال تایید...") : t("تایید نهایی پرداخت")}
          </button>
        </div>

        <input
          type="text"
          value={authorityCode}
          onChange={(e) => setAuthorityCode(e.target.value)}
          placeholder={t("کد Authority / پیگیری (پس از بازگشت از درگاه خودکار پر می‌شود)")}
          dir="ltr"
          className="w-full rounded-xl border border-border bg-bg-main px-4 py-2.5 text-end font-mono text-xs text-text-dark outline-none placeholder:text-start placeholder:font-sans placeholder:text-text-muted focus:border-primary"
        />
      </div>

      {statusMessage && (
        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs font-bold ${
            isError
              ? "border-red-500/40 bg-red-500/15 text-red-400"
              : "border-emerald-500/40 bg-emerald-500/15 text-emerald-400"
          }`}
        >
          <span>
            {statusMessage.formatKey
              ? t(statusMessage.formatKey, {
                  message: localizedStatus,
                  code: formatNumber(statusMessage.code),
                })
              : localizedStatus}
          </span>
          {isPaymentCompleted && !isError && (
            <Link
              to="/dashboard/my-courses"
              className="rounded-full bg-emerald-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
            >
              {t("مشاهده در دوره‌های من")}
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
