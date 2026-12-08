
import { useState } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { Eye, EyeOff } from "react-feather";
import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";

import useLocale from "../../hooks/useLocale";
import Button from "../../common/Button";
import { changingPassword } from "../../../core/services/dashboard/profile.api";

export default function ChangePassword() {
  const { t, direction, apiMessage } = useLocale();

  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const validationSchema = Yup.object({
    oldPassword: Yup.string().required(
      t("رمز عبور فعلی الزامی است")
    ),
    newPassword: Yup.string()
      .required(t("رمز عبور جدید الزامی است"))
      .min(6, t("رمز عبور باید حداقل ۶ کاراکتر باشد")),
  });

  const { mutate, isPending } = useMutation({
    mutationFn: changingPassword,

    onSuccess: () => {
      toast.success(t("رمز عبور با موفقیت تغییر کرد"));
    },

    onError: (error) => {
      const message = apiMessage(
        error?.response?.data?.message,
        "تغییر رمز عبور ناموفق بود"
      );

      toast.error(message);
    },
  });

  const handleSubmit = (values, { resetForm }) => {
    mutate(values, {
      onSuccess: () => {
        resetForm();
        setShowOldPassword(false);
        setShowNewPassword(false);
      },
    });
  };

  return (
    <Formik
      initialValues={{
        oldPassword: "",
        newPassword: "",
      }}
      validationSchema={validationSchema}
      onSubmit={handleSubmit}
    >
      <Form
        className="flex w-full flex-col gap-6 text-start"
        dir={direction}
        noValidate
      >
         
        <div className="flex flex-col gap-3">
          <label
            htmlFor="oldPassword"
            className="text-[16px] font-semibold text-text-dark"
          >
            {t("رمز عبور فعلی")}
          </label>

          <div className="relative w-full max-w-[576px]">
            <Field
              id="oldPassword"
              type={showOldPassword ? "text" : "password"}
              name="oldPassword"
              placeholder={t("رمز عبور فعلی خود را وارد کنید")}
              autoComplete="current-password"
              className="h-[48px] w-full rounded-[24px] border border-border bg-bg-main px-5 pe-12 text-start text-[12px] font-medium text-text-dark outline-none placeholder:text-text-muted focus:border-primary"
            />

            <button
              type="button"
              onClick={() =>
                setShowOldPassword((previous) => !previous)
              }
              aria-label={
                showOldPassword
                  ? t("مخفی کردن رمز عبور")
                  : t("نمایش رمز عبور")
              }
              className="absolute end-4 top-1/2 -translate-y-1/2 text-text-muted transition-colors hover:text-primary"
            >
              {showOldPassword ? (
                <EyeOff size={18} />
              ) : (
                <Eye size={18} />
              )}
            </button>
          </div>

          <ErrorMessage
            name="oldPassword"
            render={(message) => (
              <p className="text-xs font-medium text-danger">
                {message}
              </p>
            )}
          />
        </div>

         
        <div className="flex flex-col gap-3">
          <label
            htmlFor="newPassword"
            className="text-[16px] font-semibold text-text-dark"
          >
            {t("رمز عبور جدید")}
          </label>

          <div className="relative w-full max-w-[576px]">
            <Field
              id="newPassword"
              type={showNewPassword ? "text" : "password"}
              name="newPassword"
              placeholder={t("رمز عبور جدید خود را وارد کنید")}
              autoComplete="new-password"
              className="h-[48px] w-full rounded-[24px] border border-border bg-bg-main px-5 pe-12 text-start text-[12px] font-medium text-text-dark outline-none placeholder:text-text-muted focus:border-primary"
            />

            <button
              type="button"
              onClick={() =>
                setShowNewPassword((previous) => !previous)
              }
              aria-label={
                showNewPassword
                  ? t("مخفی کردن رمز عبور")
                  : t("نمایش رمز عبور")
              }
              className="absolute end-4 top-1/2 -translate-y-1/2 text-text-muted transition-colors hover:text-primary"
            >
              {showNewPassword ? (
                <EyeOff size={18} />
              ) : (
                <Eye size={18} />
              )}
            </button>
          </div>

          <ErrorMessage
            name="newPassword"
            render={(message) => (
              <p className="text-xs font-medium text-danger">
                {message}
              </p>
            )}
          />
        </div>

         
        <div className="mt-2 w-full sm:w-auto">
          <Button
            type="submit"
            content={
              isPending
                ? t("در حال ثبت...")
                : t("تغییر رمز عبور")
            }
            color="bg-primary"
            disabled={isPending}
            customStyle="w-full sm:w-auto"
          />
        </div>
      </Form>
    </Formik>
  );
}
