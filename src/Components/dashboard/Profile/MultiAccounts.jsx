
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Skeleton } from "@heroui/react";
import { CheckCircle, Plus, Trash2 } from "react-feather";

import useLocale from "../../hooks/useLocale";
import Button from "../../common/Button";
import Modal from "../../../pages/mySchedule/modals/Modal";
import accountIcon from "../../../assets/icons/account.svg";

import {
  useActiveAccount,
  useMyAccounts,
  useRemoveAccount,
} from "../../../hooks/dashboard/useMultiAccount";

export default function MultiAccounts() {
  const { t, direction } = useLocale();
  const navigate = useNavigate();

  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data, isLoading } = useMyAccounts();

  const remove = useRemoveAccount();
  const activate = useActiveAccount();

  const accounts = data?.accounts || [];
  const activeId = data?.activeId;

  const handleConfirmDelete = () => {
    if (!deleteTarget?.id) return;

    remove.mutate(deleteTarget.id, {
      onSuccess: () => setDeleteTarget(null),
    });
  };

  const handleActivate = (accountId) => {
    activate.mutate(accountId);
  };

  return (
    <div
      className="flex w-full min-w-0 flex-col gap-5 sm:gap-6"
      dir={direction}
    >
      {/* Header */}
      <div className="flex w-full max-w-[576px] flex-wrap items-center justify-between gap-3">
        <h3 className="text-sm font-bold text-text-dark sm:text-base">
          {t("حساب‌های کاربری من")}
        </h3>

        <Button
          type="button"
          content={
            <>
              <Plus size={18} />
              {t("افزودن حساب")}
            </>
          }
          color="bg-primary"
          textSize="text-xs sm:text-sm"
          customStyle="font-bold px-3 sm:px-4 py-2 whitespace-nowrap"
          onClick={() => navigate("/auth/login")}
        />
      </div>

      {/* Accounts */}
      <div className="flex w-full max-w-[576px] min-w-0 flex-col gap-3">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="flex min-w-0 items-center gap-3 rounded-2xl bg-bg-light p-3"
            >
              <Skeleton className="h-10 w-10 shrink-0 rounded-full sm:h-12 sm:w-12" />

              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <Skeleton className="h-4 w-32 max-w-full rounded-lg" />
                <Skeleton className="h-3 w-20 rounded-lg" />
              </div>

              <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
            </div>
          ))
        ) : accounts.length === 0 ? (
          <div className="rounded-2xl bg-bg-light px-4 py-8 text-center text-sm text-text-muted">
            {t("حسابی ثبت نشده است.")}
          </div>
        ) : (
          accounts.map((account) => {
            const isActive =
              String(account.id) === String(activeId);

            return (
              <div
                key={account.id}
                className={`
                  flex w-full min-w-0 flex-wrap items-center gap-3
                  rounded-2xl p-3 transition-colors
                  sm:flex-nowrap sm:gap-3 sm:p-3
                  ${
                    isActive
                      ? "bg-primary text-white"
                      : "bg-bg-light text-text-dark"
                  }
                `}
              >
                {/* Account Image */}
                <img
                  src={account.profileImage || accountIcon}
                  alt={t("تصویر حساب کاربری")}
                  onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = accountIcon;
                  }}
                  className="h-10 w-10 shrink-0 rounded-full border border-white/30 object-cover sm:h-12 sm:w-12"
                />

                {/* Account Info */}
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="truncate text-xs font-bold sm:text-sm">
                    {account.phoneNumber ||
                      `${t("حساب کاربری")} ${account.id}`}
                  </span>

                  <span
                    className={`truncate text-[10px] font-medium sm:text-xs ${
                      isActive
                        ? "text-white/80"
                        : "text-text-muted"
                    }`}
                  >
                    {isActive
                      ? t("حساب فعال")
                      : `${t("شناسه")}: ${account.id}`}
                  </span>
                </div>

                {/* Actions */}
                <div className="flex shrink-0 items-center gap-2">
                  {!isActive && (
                    <Button
                      type="button"
                      content={
                        <>
                          <CheckCircle size={15} />
                          <span>{t("انتخاب اکانت فعال")}</span>
                        </>
                      }
                      color="bg-bg-main"
                      textColor="text-primary"
                      textSize="text-[10px] sm:text-xs"
customStyle="!w-auto !px-2 !py-1.5 sm:!px-3 sm:!py-2 shrink-0 whitespace-nowrap border border-primary font-bold text-[10px] sm:text-xs"                      disabled={activate.isPending}
                      onClick={() => handleActivate(account.id)}
                    />
                  )}

                  {isActive && (
                    <span className="shrink-0 rounded-full bg-white/20 px-2 sm:px-3 py-2 text-[10px] font-bold sm:text-xs">
                      {t("فعال")}
                    </span>
                  )}

                  <Button
                    type="button"
                    circle
                    title={t("حذف حساب")}
                    color="bg-bg-main"
                    textColor="text-danger"
                    customStyle="h-8 w-8 shrink-0 border border-danger"
                    content={<Trash2 size={15} />}
                    onClick={() => setDeleteTarget(account)}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Delete Confirmation */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => {
          if (!remove.isPending) setDeleteTarget(null);
        }}
        title={t("حذف حساب")}
        size="md"
        footer={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              content={
                remove.isPending
                  ? t("در حال حذف...")
                  : t("بله، حذف شود")
              }
              color="bg-danger"
              textColor="text-white"
              textSize="text-xs"
              customStyle="font-bold px-3 py-2 disabled:opacity-50"
              disabled={remove.isPending}
              onClick={handleConfirmDelete}
            />

            <Button
              type="button"
              content={t("انصراف")}
              color="bg-bg-main"
              textColor="text-text-dark"
              textSize="text-xs"
              customStyle="font-bold px-3 py-2 border border-border"
              disabled={remove.isPending}
              onClick={() => setDeleteTarget(null)}
            />
          </div>
        }
      >
        <p
          dir={direction}
          className="break-words text-xs font-medium text-text-dark sm:text-sm"
        >
          {t("آیا می‌خواهید حساب")}{" "}
          {deleteTarget?.phoneNumber || deleteTarget?.id}{" "}
          {t("حذف شود؟")}
        </p>
      </Modal>
    </div>
  );
}
