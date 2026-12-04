import useLocale from "../../../Components/hooks/useLocale";
import React from "react";
import { useFormik } from "formik";
import { useLocation, useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
 
import { useDispatch } from "react-redux";
import { setSession } from "../../../Components/features/auth/authSlice";
import { verifyLoginCodeApi } from "../../../core/services/auth/login";
import InputGroup from "../../../Components/common/auth/InputGroup.jsx";
import Button from "../../../Components/common/auth/Button.jsx";
import AuthProgress from "../../../Components/common/auth/AuthProgress.jsx";
import { loginProgressSteps } from "../../../Components/common/auth/authProgress.config.js";
import toast from "react-hot-toast";

export default function LoginVerification() {
  
  const { t, apiMessage } = useLocale();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const queryClient = useQueryClient();

  const phoneOrGmail = location.state?.phoneOrGmail ?? "";

  const loginMutation = useMutation({
    mutationFn: verifyLoginCodeApi,
    onSuccess: (data) => {
      const session = data?.token ? data : data?.data;
      if (!session?.token) {
        toast.error(apiMessage(data?.message, "تأیید کد با خطا مواجه شد. دوباره تلاش کنید."));
        return;
      }

      queryClient.removeQueries();
      dispatch(setSession(session));
      toast.success(t("با موفقیت وارد شدید"));
      navigate("/");
    },
    onError: (error) => {
      toast.error(apiMessage(error?.response?.data?.message, "تأیید کد با خطا مواجه شد. دوباره تلاش کنید."));
    },
  });
  const formik = useFormik({
    initialValues: {
      code: "",
    },

    validate: (values) => {
      const errors = {};

      if (!values.code.trim()) {
        errors.code = "لطفاً کد تأیید را وارد کنید.";
      }

      return errors;
    },

    onSubmit: (values) => {
      if (!phoneOrGmail) return;
      loginMutation.mutate({
        code: values.code.trim(),
        phoneOrGmail,
      });
    },
  });

  const errorMessage =
    loginMutation.error?.response?.data?.message ||
    loginMutation.error?.message;

  return (
    <div
      
      className="flex min-h-screen w-full flex-col gap-6 bg-bg-main px-4 py-4 sm:px-6 md:min-h-[650px] md:max-w-[748px] md:py-6 md:px-8 lg:px-12 xl:px-24"
    >
      <div className="mb-2 flex w-full items-center justify-end md:hidden">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="flex items-center justify-center gap-1.5 rounded-full border border-[#e5e7eb] px-3 py-1.5 text-[13px] font-semibold text-primary transition-colors hover:bg-gray-50"
        >
          {t("صفحه اصلی")}
        </button>
      </div>

      <AuthProgress steps={loginProgressSteps} activeStep={2} />

      <form
        onSubmit={formik.handleSubmit}
        className="flex w-full flex-col items-center"
      >
        <div className="mt-2 flex w-full max-w-[398px] flex-col items-start gap-2 text-start md:mt-0">
          <h1 className="text-[26px] font-bold text-text-dark md:text-[28px]">
            {t("تأیید کد دو مرحله‌ای!")}
          </h1>

          <p className="w-full text-[13px] font-medium leading-relaxed text-text-muted md:text-base">
            {t(phoneOrGmail ? "کد دریافت‌شده را برای ورود وارد کنید." : "برای دریافت کد، ابتدا به صفحهٔ ورود برگردید.")}
          </p>
        </div>

        <div className="mt-8 flex w-full max-w-[398px] flex-col gap-4 md:mt-6">
          <InputGroup
            id="code"
            dir="ltr"
            label={t("کد دو مرحله‌ای")}
            type="text"
            placeholder={t("کد دو مرحله‌ای خود را وارد کنید")}
            value={formik.values.code}
            onChange={formik.handleChange}
            error={
              formik.submitCount > 0 && formik.errors.code
                ? formik.errors.code
                : null
            }
          />
        </div>

        {loginMutation.isError && (
          <p
            className="mt-4 w-full max-w-[398px] text-sm leading-relaxed text-red-600"
            role="alert"
          >
            {apiMessage(errorMessage, "تأیید کد با خطا مواجه شد. دوباره تلاش کنید.")}
          </p>
        )}

        <div className="mt-8 w-full max-w-[398px] md:mt-4">
          <Button type="submit" disabled={!phoneOrGmail || loginMutation.isPending}>
            {loginMutation.isPending ? t("در حال بررسی کد...") : t("تأیید و ورود")}
          </Button>
        </div>

        <div className="mt-6 flex w-full max-w-[398px] justify-center">
          <button
            type="button"
            onClick={() => navigate("/auth/login")}
            className="flex h-10 w-[141px] cursor-pointer items-center justify-center rounded-[34px] border border-[#dcdcdc] bg-[#fcfcfc] text-[13px] font-semibold text-primary transition-colors hover:bg-gray-50 md:text-base"
          >
            {t("بازگشت")}
          </button>
        </div>
      </form>
    </div>
  );
}
