import { translateMessage } from "../../core/i18n/i18n.js";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocalizedQuery } from "../../Components/hooks/useLocale";
import toast from "react-hot-toast";
import {
  activeAccount,
  addAccount,
  getMyAccounts,
  removeAccount,
} from "../../core/services/dashboard/profile.api";

const accountsKey = ["myAccounts"];

export const useMyAccounts = () =>
  useLocalizedQuery({
    queryKey: accountsKey,
    queryFn: getMyAccounts,
  });

export const useAddAccount = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: addAccount,
    onSuccess: (data) => {
      toast.success(translateMessage(data?.message, "حساب کاربری اضافه شد"));
      qc.invalidateQueries({ queryKey: accountsKey });
    },
    onError: (error) => {
      toast.error(translateMessage(error?.response?.data?.errors?.[0]?.message ||
          error?.response?.data?.message,
          "افزودن حساب ناموفق بود"));
    },
  });
};

export const useRemoveAccount = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: removeAccount,
    onSuccess: (data) => {
      toast.success(translateMessage(data?.message, "حساب کاربری حذف شد"));
      qc.invalidateQueries({ queryKey: accountsKey });
    },
    onError: (error) => {
      toast.error(translateMessage(error?.response?.data?.errors?.[0]?.message ||
          error?.response?.data?.message,
          "حذف حساب ناموفق بود"));
    },
  });
};

export const useActiveAccount = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: activeAccount,
    onSuccess: (data) => {
      toast.success(translateMessage(data?.message, "حساب کاربری فعال شد"));
      qc.invalidateQueries();
    },
    onError: (error) => {
      toast.error(translateMessage(error?.response?.data?.errors?.[0]?.message ||
          error?.response?.data?.message,
          "فعال‌سازی حساب ناموفق بود"));
    },
  });
};
