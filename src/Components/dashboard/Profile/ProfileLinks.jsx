
import useLocale from "../../hooks/useLocale";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { Skeleton } from "@heroui/react";

import Button from "../../common/Button";
import {
  useProfile,
  useUpdateProfile,
} from "../../../hooks/dashboard/userProfile";

export default function ProfileLinks() {
  const { t, direction } = useLocale();

  const { mutate, isPending } = useUpdateProfile();
  const { data: profile, isLoading } = useProfile();

  const birthDay = profile?.birthDay ?? "";

  const initialValues = {
    telegram: profile?.telegramLink ?? "",
    linkedin: profile?.linkdinProfile ?? "",
  };

  const validationSchema = Yup.object({
    telegram: Yup.string()
      .trim()
      .url(t("لینک تلگرام معتبر نیست")),
    linkedin: Yup.string()
      .trim()
      .url(t("لینک لینکدین معتبر نیست")),
  });

  const handleSubmit = (values) => {
    mutate({
      BirthDay: birthDay,
      TelegramLink: values.telegram,
      LinkdinProfile: values.linkedin,
    });
  };

  if (isLoading) {
    return (
      <div
        className="flex w-full flex-col gap-6 text-start"
        dir={direction}
      >
        <div className="flex flex-col gap-3">
          <Skeleton className="h-5 w-16 rounded-lg">
            <div className="h-5 w-full rounded-lg bg-default-200" />
          </Skeleton>

          <Skeleton className="h-[48px] w-full max-w-[576px] rounded-[24px]">
            <div className="h-full w-full rounded-[24px] bg-default-200" />
          </Skeleton>
        </div>

        <div className="flex flex-col gap-3">
          <Skeleton className="h-5 w-16 rounded-lg">
            <div className="h-5 w-full rounded-lg bg-default-200" />
          </Skeleton>

          <Skeleton className="h-[48px] w-full max-w-[576px] rounded-[24px]">
            <div className="h-full w-full rounded-[24px] bg-default-200" />
          </Skeleton>
        </div>

        <div className="mt-2 w-full sm:w-auto">
          <Skeleton className="h-[48px] w-full rounded-[24px] sm:w-[150px]">
            <div className="h-full w-full rounded-[24px] bg-default-200" />
          </Skeleton>
        </div>
      </div>
    );
  }

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={handleSubmit}
      enableReinitialize
    >
      <Form
        className="flex w-full flex-col gap-6 text-start"
        dir={direction}
        noValidate
      >
         
        <div className="flex flex-col gap-3">
          <label
            htmlFor="telegram"
            className="text-[16px] font-semibold text-text-dark"
          >
            {t("تلگرام")}
          </label>

          <Field
            id="telegram"
            type="text"
            name="telegram"
            dir="ltr"
            placeholder={t("لینک تلگرام خود را وارد کنید")}
            className="h-[48px] w-full max-w-[576px] rounded-[24px] border border-border bg-bg-main px-5 text-start text-[12px] font-medium text-text-dark outline-none placeholder:text-text-muted focus:border-primary"
          />

          <ErrorMessage
            name="telegram"
            render={(message) => (
              <p className="text-xs font-medium text-danger">
                {message}
              </p>
            )}
          />
        </div>

         
        <div className="flex flex-col gap-3">
          <label
            htmlFor="linkedin"
            className="text-[16px] font-semibold text-text-dark"
          >
            {t("لینکدین")}
          </label>

          <Field
            id="linkedin"
            type="text"
            name="linkedin"
            dir="ltr"
            placeholder={t("لینک لینکدین خود را وارد کنید")}
            className="h-[48px] w-full max-w-[576px] rounded-[24px] border border-border bg-bg-main px-5 text-start text-[12px] font-medium text-text-dark outline-none placeholder:text-text-muted focus:border-primary"
          />

          <ErrorMessage
            name="linkedin"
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
                : t("ذخیره اطلاعات")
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
