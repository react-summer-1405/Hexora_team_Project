import { useApiQuery } from "../../Components/hooks/useLocale";

import {
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";


import {
  deleteStoredAccount,
  getMyAccounts,
  switchStoredAccount,
} from "../../core/services/auth/accountManager";
import { setSession } from "../../Components/features/auth/authSlice";

export const useMyAccounts = () => {
  return useApiQuery({
    queryKey: ["my-accounts"],
    queryFn: getMyAccounts,
    staleTime: 0,
  });
};

export const useRemoveAccount = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => deleteStoredAccount(id),

    onSuccess: (data) => {
      queryClient.setQueryData(["my-accounts"], data);
      queryClient.invalidateQueries({
        queryKey: ["my-accounts"],
      });
    },
  });
};

export const useActiveAccount = () => {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (id) => switchStoredAccount(id),

    onSuccess: (account) => {
      queryClient.clear();

      dispatch(setSession(account));

      queryClient.setQueryData(["my-accounts"], getMyAccounts());

      navigate("/");
    },
  });
};

export const useAddAccount = () => {
  return useMutation({
    mutationFn: async () => {
      throw new Error(
      );
    },
  });
};
