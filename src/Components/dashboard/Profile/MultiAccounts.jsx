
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
      className="flex w-full flex-col gap-6 text-start"
      dir={direction}
    >
      {/* Header */}
      <div className="flex w-full max-w-[576px] items-center justify-between gap-3">
        <h3 className="text-base font-bold text-text-dark">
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
          textSize="text-sm"
          customStyle="font-bold px-4 py-2"
          onClick={() => navigate("/auth/login")}
        />
      </div>

      {/* Accounts */}
      <div className="flex w-full max-w-[576px] flex-col gap-3">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="flex items-center gap-3 rounded-2xl bg-bg-light p-3"
            >
              <Skeleton className="h-12 w-12 shrink-0 rounded-full" />

              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-4 w-32 rounded-lg" />
                <Skeleton className="h-3 w-20 rounded-lg" />
              </div>

              <Skeleton className="h-8 w-8 rounded-full" />
            </div>
          ))
        ) : accounts.length === 0 ? (
          <div className="py-6 text-center text-sm text-text-muted">
            {t("حسابی ثبت نشده است.")}
          </div>
        ) : (
          accounts.map((account) => {
            const isActive =
              String(account.id) === String(activeId);

            return (
              <div
                key={account.id}
                className={`flex items-center gap-3 rounded-2xl p-3 transition-colors ${
                  isActive
                    ? "bg-primary text-white"
                    : "bg-bg-light text-text-dark"
                }`}
              >
                {/* Account Image */}
                <img
                  src={account.profileImage || accountIcon}
                  alt={t("تصویر حساب کاربری")}
                  onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = accountIcon;
                  }}
                  className="h-12 w-12 shrink-0 rounded-full border border-white/30 object-cover"
                />

                {/* Account Info */}
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="truncate text-sm font-bold">
                    {account.phoneNumber ||
                      `${t("حساب کاربری")} ${account.id}`}
                  </span>

                  <span
                    className={`text-xs font-medium ${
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

                {/* Activate Account */}
                {!isActive && (
                  <Button
                    type="button"
                    content={
                      <>
                        <CheckCircle size={15} />
                        {t("انتخاب اکانت فعال")}
                      </>
                    }
                    color="bg-bg-main"
                    textColor="text-primary"
                    textSize="text-xs"
                    customStyle="shrink-0 border border-primary px-3 py-2 font-bold"
                    disabled={activate.isPending}
                    onClick={() => handleActivate(account.id)}
                  />
                )}

                {/* Active Status */}
                {isActive && (
                  <span className="shrink-0 rounded-full bg-white/20 px-3 py-2 text-xs font-bold">
                    {t("فعال")}
                  </span>
                )}

                {/* Delete */}
                <Button
                  type="button"
                  circle
                  title={t("حذف حساب")}
                  color="bg-bg-main"
                  textColor="text-danger"
                  customStyle="h-8 w-8 shrink-0 border border-danger"
                  content={<Trash2 size={16} />}
                  onClick={() => setDeleteTarget(account)}
                />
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
          <>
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
              customStyle="font-bold px-3 py-1.5 disabled:opacity-50"
              disabled={remove.isPending}
              onClick={handleConfirmDelete}
            />

            <Button
              type="button"
              content={t("انصراف")}
              color="bg-bg-main"
              textColor="text-text-dark"
              textSize="text-xs"
              customStyle="font-bold px-3 py-1.5 border border-border"
              disabled={remove.isPending}
              onClick={() => setDeleteTarget(null)}
            />
          </>
        }
      >
        <p
          dir={direction}
          className="text-sm font-medium text-text-dark"
        >
          {t("آیا می‌خواهید حساب")}{" "}
          {deleteTarget?.phoneNumber || deleteTarget?.id}{" "}
          {t("حذف شود؟")}
        </p>
      </Modal>
    </div>
  );
}
