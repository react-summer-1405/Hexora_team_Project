
import { useState } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { Skeleton } from "@heroui/react";
import { CheckCircle, Eye, EyeOff, Plus, Trash2 } from "react-feather";

import useLocale from "../../hooks/useLocale";
import Button from "../../common/Button";
import Modal from "../../../pages/mySchedule/modals/Modal";
import accountIcon from "../../../assets/icons/account.svg";

import {
  useActiveAccount,
  useAddAccount,
  useMyAccounts,
  useRemoveAccount,
} from "../../../hooks/dashboard/useMultiAccount";

export default function MultiAccounts() {
  const { t, direction, locale, } = useLocale();

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [activeTarget, setActiveTarget] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const { data, isLoading } = useMyAccounts();

  const add = useAddAccount();
  const remove = useRemoveAccount();
  const activate = useActiveAccount();

  const accounts = data?.accounts || [];
  const activeId = data?.activeId;

  const validationSchema = Yup.object({
    phoneOrGmail: Yup.string()
      .trim()
      .required(t("شماره یا ایمیل را وارد کنید")),
    password: Yup.string().required(t("رمز عبور را وارد کنید")),
  });

  const handleAdd = (values, { resetForm }) => {
    add.mutate(values, {
      onSuccess: () => {
        resetForm();
        setIsAddOpen(false);
        setShowPassword(false);
      },
    });
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget?.id) return;

    remove.mutate(deleteTarget.id, {
      onSuccess: () => setDeleteTarget(null),
    });
  };

  const handleConfirmActive = () => {
    if (!activeTarget?.id) return;

    activate.mutate(activeTarget.id, {
      onSuccess: () => setActiveTarget(null),
    });
  };

  const handleCloseAdd = () => {
    if (add.isPending) return;

    setIsAddOpen(false);
    setShowPassword(false);
  };

  return (
    <div
      className="flex w-full flex-col gap-6 text-start"
      dir={direction}
    >
       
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
          onClick={() => setIsAddOpen(true)}
        />
      </div>

       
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
              <Skeleton className="h-8 w-8 rounded-full" />
            </div>
          ))
        ) : accounts.length === 0 ? (
          <div className="py-6 text-center text-sm text-text-muted">
            {t("حسابی ثبت نشده است.")}
          </div>
        ) : (
          accounts.map((account) => {
            const isActive = account.id === activeId;

            return (
              <div
                key={account.id}
                className={`flex items-center gap-3 rounded-2xl p-3 transition-colors ${
                  isActive
                    ? "bg-primary text-white"
                    : "bg-bg-light text-text-dark"
                }`}
              >
                <img
                  src={account.currentPictureAddress || accountIcon}
                  alt={t("تصویر حساب کاربری")}
                  onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = accountIcon;
                  }}
                  className="h-12 w-12 shrink-0 rounded-full border border-white/30 object-cover"
                />

                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm font-bold">
                    {account.fName} {account.lName}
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
                      : new Date(account.insertDate).toLocaleDateString(
                          locale
                        )}
                  </span>
                </div>

                {!isActive && (
                  <Button
                    circle
                    title={t("فعال‌سازی حساب")}
                    color="bg-bg-main"
                    textColor="text-primary"
                    customStyle="w-8 h-8 border border-primary"
                    content={<CheckCircle size={16} />}
                    onClick={() => setActiveTarget(account)}
                  />
                )}

                <Button
                  circle
                  title={t("حذف حساب")}
                  color="bg-bg-main"
                  textColor="text-danger"
                  customStyle="w-8 h-8 border border-danger"
                  content={<Trash2 size={16} />}
                  onClick={() => setDeleteTarget(account)}
                />
              </div>
            );
          })
        )}
      </div>

       
      <Modal
        isOpen={isAddOpen}
        onClose={handleCloseAdd}
        title={t("افزودن حساب کاربری")}
        size="md"
      >
        <Formik
          initialValues={{
            phoneOrGmail: "",
            password: "",
            rememberMe: true,
          }}
          validationSchema={validationSchema}
          onSubmit={handleAdd}
        >
          <Form
            dir={direction}
            className="flex flex-col gap-4 text-start"
            noValidate
          >
            <div className="flex flex-col gap-2">
              <label
                htmlFor="phoneOrGmail"
                className="text-sm font-semibold text-text-dark"
              >
                {t("شماره موبایل یا ایمیل")}
              </label>

              <Field
                id="phoneOrGmail"
                name="phoneOrGmail"
                dir="ltr"
                autoComplete="username"
                placeholder={t("شماره یا ایمیل را وارد کنید")}
                className="h-[48px] w-full rounded-[24px] border border-border bg-bg-main px-5 text-start text-[12px] font-medium text-text-dark outline-none focus:border-primary"
              />

              <ErrorMessage
                name="phoneOrGmail"
                render={(message) => (
                  <p className="text-xs font-medium text-danger">
                    {message}
                  </p>
                )}
              />
            </div>

             
            <div className="flex flex-col gap-2">
              <label
                htmlFor="password"
                className="text-sm font-semibold text-text-dark"
              >
                {t("رمز عبور")}
              </label>

              <div className="relative w-full">
                <Field
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  dir="ltr"
                  autoComplete="new-password"
                  placeholder={t("رمز عبور را وارد کنید")}
                  className="h-[48px] w-full rounded-[24px] border border-border bg-bg-main px-5 pe-12 text-start text-[12px] font-medium text-text-dark outline-none focus:border-primary"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword((previous) => !previous)
                  }
                  aria-label={
                    showPassword
                      ? t("مخفی کردن رمز عبور")
                      : t("نمایش رمز عبور")
                  }
                  className="absolute end-4 top-1/2 -translate-y-1/2 cursor-pointer text-text-muted transition-colors hover:text-primary"
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>

              <ErrorMessage
                name="password"
                render={(message) => (
                  <p className="text-xs font-medium text-danger">
                    {message}
                  </p>
                )}
              />
            </div>

             
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-text-dark">
              <Field
                type="checkbox"
                name="rememberMe"
                className="h-4 w-4 accent-primary"
              />
              {t("مرا به خاطر بسپار")}
            </label>

             
            <div className="flex items-center gap-2">
              <Button
                type="submit"
                content={
                  add.isPending
                    ? t("در حال ثبت...")
                    : t("افزودن")
                }
                color="bg-primary"
                textSize="text-sm"
                customStyle="font-bold disabled:opacity-50"
                disabled={add.isPending}
              />

              <Button
                type="button"
                content={t("انصراف")}
                color="bg-bg-main"
                textColor="text-text-dark"
                textSize="text-sm"
                customStyle="font-bold border border-border"
                disabled={add.isPending}
                onClick={handleCloseAdd}
              />
            </div>
          </Form>
        </Formik>
      </Modal>

       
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
          {deleteTarget?.fName} {deleteTarget?.lName}{" "}
          {t("حذف شود؟")}
        </p>
      </Modal>

       
      <Modal
        isOpen={Boolean(activeTarget)}
        onClose={() => {
          if (!activate.isPending) setActiveTarget(null);
        }}
        title={t("فعال‌سازی حساب")}
        size="md"
        footer={
          <>
            <Button
              type="button"
              content={
                activate.isPending
                  ? t("در حال ثبت...")
                  : t("بله، فعال شود")
              }
              color="bg-primary"
              textSize="text-sm"
              customStyle="font-bold disabled:opacity-50"
              disabled={activate.isPending}
              onClick={handleConfirmActive}
            />

            <Button
              type="button"
              content={t("خیر")}
              color="bg-bg-main"
              textColor="text-text-dark"
              textSize="text-sm"
              customStyle="font-bold border border-border"
              disabled={activate.isPending}
              onClick={() => setActiveTarget(null)}
            />
          </>
        }
      >
        <p
          dir={direction}
          className="text-sm font-medium text-text-dark"
        >
          {t("آیا می‌خواهید حساب")}{" "}
          {activeTarget?.fName} {activeTarget?.lName}{" "}
          {t("فعال شود؟")}
        </p>
      </Modal>
    </div>
  );
}
