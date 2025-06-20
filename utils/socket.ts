import { io, Socket } from "socket.io-client";
import { DefaultEventsMap } from "@socket.io/component-emitter";

import api from "./api";

import { SecureStoreEncrypted } from "./SecureStorage";
import authEventEmitter from "./auth-event-emitter";

import { useOnlineUsersStore } from "@/stores/onlineUsersStore";

let socket: Socket<DefaultEventsMap, DefaultEventsMap> | null = null;

const createSocket = async (): Promise<
    Socket<DefaultEventsMap, DefaultEventsMap>
> => {
    const accessToken = SecureStoreEncrypted.getItem("accessToken");

    socket = io(process.env.EXPO_PUBLIC_BACKEND_URL as string, {
        auth: {
            token: `Bearer ${accessToken}`,
        },
        transports: ["websocket"],
        reconnection: true,
    });

    socket.on("connect", () => {
        console.log("Conectado ao servidor de socket");
    });

    socket.on("connect_error", async (error: any) => {
        console.log("Erro ao conectar ao servidor de socket:", error.message);

        if (!socket) {
            return;
        }

        if (error && error.message.indexOf("Invalid access token") !== -1) {
            try {
                console.log("Tentando renovar o token...");
                const refreshToken =
                    SecureStoreEncrypted.getItem("refreshToken");

                if (refreshToken) {
                    const response = await api.post("/auth/refresh-token", {
                        refreshToken: refreshToken,
                    });

                    console.log("Token renovado com sucesso", response.data);

                    const newAccessToken = response.data.access_token;
                    SecureStoreEncrypted.saveItem(
                        "accessToken",
                        newAccessToken,
                    );

                    (socket.auth as { token: string }).token =
                        `Bearer ${newAccessToken}`;
                    socket.connect();
                } else {
                    console.log("Token não encontrado, forçando logout");
                    authEventEmitter.emit("force-logout");
                }
            } catch (refreshError) {
                console.error("Erro ao tentar renovar o token:", refreshError);
                authEventEmitter.emit("force-logout");
            }
        }
    });

    socket.on("initialOnlineUsers", (data: { userIds: number[] }) => {
        const { addOnlineUser } = useOnlineUsersStore.getState();

        data.userIds.forEach((userId) => {
            addOnlineUser(userId);
        });
    });

    socket.on("userOnline", (data: { userId: number }) => {
        useOnlineUsersStore.getState().addOnlineUser(data.userId);
    });

    socket.on("userOffline", (data: { userId: number }) => {
        useOnlineUsersStore.getState().removeOnlineUser(data.userId);
    });

    return socket;
};

export const getSocket = async (): Promise<
    Socket<DefaultEventsMap, DefaultEventsMap>
> => {
    if (!socket || !socket.connected) {
        if (socket) {
            socket.disconnect();
        }
        socket = await createSocket();
    }
    return socket;
};
