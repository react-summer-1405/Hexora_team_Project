import { translateMessage } from "../../core/i18n/i18n.js";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocalizedQuery } from "./useLocale";

import toast from "react-hot-toast";
import { closeTicket, createTicket, getMyAllTickets, getTicketChatDetailUser, sendUserMessage } from "../../core/services/ticket/ticket";



const ticketKey = ["ticketKey"]

export const useMyAllTickets = () =>
    useLocalizedQuery({
        queryKey: ticketKey,
        queryFn: ()=>getMyAllTickets({perPage:1000}),
        
    });



export const useCreateTicket = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: createTicket,
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ticketKey
            });
        },
        onError: (error) => {
            toast.error(translateMessage(error?.response?.data?.message, "ارسال پیام ناموفق بود"));
        },
    });
};


export const useCloseTicket = () =>
    useMutation({
        mutationFn: closeTicket,
        onSuccess: (data) => toast.success(translateMessage(data?.message, "تیکت بسته شده")),
        onError: (error) => {
            toast.error(translateMessage(error?.response?.data?.message, "مشکلی پیش آمد"));
        },

    })

export const useSendUserMessage = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: sendUserMessage,
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ticketKey
            });
        },
        onError: (error) => {
            toast.error(translateMessage(error?.response?.data?.message, "ارسال پیام ناموفق بود"));
        },
    });
};

export const useTicketChatDetailUser = (id) =>
    useLocalizedQuery({
        queryKey: [...ticketKey, id],
        queryFn: () => getTicketChatDetailUser(id),
        enabled: Boolean(id),
        refetchInterval: 4000,
    });




