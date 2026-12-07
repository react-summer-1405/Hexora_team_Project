import { translateMessage } from "../../core/i18n/i18n.js";
import { useSelector } from "react-redux";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocalizedQuery } from "./useLocale";
import toast from "react-hot-toast";
import {
    getAllAlerts,
    getUnseenAlerts,
    seeAlert
} from "../../core/services/notification/notification";
const notificationKey = ["notifications"];

export const useUnseenAlerts = () => {
    const token = useSelector((state) => state.auth.token);

    return useLocalizedQuery({
        queryKey: [...notificationKey, "unseen", token],
        queryFn: getUnseenAlerts,
        enabled: Boolean(token),
        refetchInterval: 60 * 1000,
    });
};

export const useAllAlerts = (isOpen) => {
    const token = useSelector((state) => state.auth.token);

    return useLocalizedQuery({
        queryKey: [...notificationKey, "all", token],
        queryFn: getAllAlerts,
        enabled: Boolean(token) && isOpen,
    });
};

export const useSeeAlert = () => {
    const queryClient = useQueryClient();
    const token = useSelector((state) => state.auth.token);

    return useMutation({
        mutationFn: seeAlert,

        onMutate: async (alertId) => {
            await queryClient.cancelQueries({ queryKey: notificationKey });

            const previous = queryClient.getQueriesData({
                queryKey: notificationKey,
            });

            queryClient.setQueryData([...notificationKey, "all", token], (old) =>
                Array.isArray(old)
                    ? old.map((alert) =>
                        alert.id === alertId ? { ...alert, seen: true } : alert
                    )
                    : old
            );
            queryClient.setQueryData([...notificationKey, "unseen", token], (old) =>
                Array.isArray(old) ? old.filter((alert) => alert.id !== alertId) : old
            );

            return { previous };
        },

        onError: (error, _alertId, context) => {
            context?.previous?.forEach(([key, data]) => {
                queryClient.setQueryData(key, data);
            });

            toast.error(translateMessage(error.response?.data?.message, "علامت‌گذاری اعلان ناموفق بود"));
        },

        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: notificationKey });
        },
    });
};
