import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
    getNotifications,
    getNotificationCount,
    readNotification,
} from "@/connection/notifications/NotificationConnection";
import { useAudioPlayerHook } from "@/utils/useAudioPlayer";
import { useSettings } from "./SettingsHook";

export const useNotifications = () => {
    const queryClient = useQueryClient();
    const { playMessageAudio } = useAudioPlayerHook();
    const { settings } = useSettings();

    const { data: paginatedNotifications, isLoading: isLoadingNotifications } =
        useQuery({
            queryKey: ["notifications"],
            queryFn: getNotifications,
        });

    const { data: notificationsCount, isLoading: isLoadingCount } = useQuery({
        queryKey: ["notificationsCount"],
        queryFn: getNotificationCount,
    });

    const { mutate: markAsRead, isPending: isMarkingAsRead } = useMutation({
        mutationFn: readNotification,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["notifications"] });
            queryClient.invalidateQueries({ queryKey: ["notificationsCount"] });

            // Tocar som se a configuração estiver habilitada
            if (settings?.customSettings?.sound?.notificationReadSound !== false) {
                playMessageAudio();
            }
        },
    });

    return {
        paginatedNotifications,
        notificationsCount,
        isLoadingNotifications,
        isLoadingCount,
        isMarkingAsRead,
        markAsRead,
    };
};
