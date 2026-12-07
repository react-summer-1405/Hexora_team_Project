import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addProfileImage, ChangeSecurityInfo, deleteProfileImage, getProfileInfo, getSecurityInfo, selectProfileImage, updateProfileInfo } from "../../core/services/dashboard/profile.api";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import useLocale from "../../Components/hooks/useLocale";


const profileKey = ["userProfile"];

const securityKey = ["userSecurity"];

export const useProfile = () => {
  const token = useSelector((state) => state.auth.token);

  return useQuery({
    queryKey: [...profileKey, token],
    queryFn: getProfileInfo,
    staleTime: 5 * 60 * 1000,
    retry: 1,
   enabled: !!token,

  });
};



export const useUpdateProfile = () => {
  const { t, apiMessage } = useLocale();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateProfileInfo,
    onSuccess: (data) => {
      if (data?.success) {
        toast.success(apiMessage(data.message, "پروفایل ذخیره شد"));
        queryClient.invalidateQueries({ queryKey: profileKey });
      } else {
        toast.error(apiMessage(data?.message, "ویرایش پروفایل انجام نشد"));
      }
    },
    onError: () => {
      toast.error(t("خطا در ارتباط با سرور"));
    },
  });
};

export const useAddProfileImage = () => {
  const { t, apiMessage } = useLocale();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addProfileImage,
    onSuccess: (data) => {
      if (data?.success) {
        toast.success(apiMessage(data.message, "تصویر آپلود شد"));
        queryClient.invalidateQueries({ queryKey: profileKey });
      } else {
        toast.error(apiMessage(data?.message, "آپلود تصویر انجام نشد"));
      }
    },
    onError: () => {
      toast.error(t("خطا در ارتباط با سرور"));
    },
  });
};

export const useSelectProfileImage = () => {
  const { t, apiMessage } = useLocale();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: selectProfileImage,
    onSuccess: (data) => {
      if (data?.success) {
        toast.success(apiMessage(data.message, "عکس پروفایل تغییر کرد"));
        queryClient.invalidateQueries({ queryKey: profileKey });
      } else {
        toast.error(apiMessage(data?.message, "انتخاب عکس پروفایل انجام نشد"));
      }
    },
    onError: () => {
      toast.error(t("خطا در ارتباط با سرور"));
    },
  });
};

export const useDeleteProfileImage = () => {
  const { t, apiMessage } = useLocale();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteProfileImage,
    onSuccess: (data) => {
      if (data?.success) {
        toast.success(apiMessage(data.message, "عکس حذف شد"));
        queryClient.invalidateQueries({ queryKey: profileKey });
      } else {
        toast.error(apiMessage(data?.message, "حذف عکس انجام نشد"));
      }
    },
    onError: () => {
      toast.error(t("خطا در ارتباط با سرور"));
    },
  });
};


export const useSecurityInfo = () => {

  return useQuery({
    queryKey: securityKey,
    queryFn: getSecurityInfo,
    staleTime: 5 * 60 * 1000,
    retry: 1,

  });
};


export const useChangeSecurityInfo = ()=>{
    const { apiMessage } = useLocale();
    const queryClient = useQueryClient();


  return useMutation({
    mutationFn:ChangeSecurityInfo,
        onSuccess: (data) => {
        toast.success(apiMessage(data.message, "اطلاعات امنیتی با موفقیت ذخیره شد"));
        queryClient.invalidateQueries({ queryKey: securityKey });

    },
    onError: (error) => {
      toast.error(apiMessage(error.response?.data?.message, "ذخیره اطلاعات امنیتی ناموفق بود"));
    },

  })
}

