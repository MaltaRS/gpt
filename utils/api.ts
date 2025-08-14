import axios from "axios";
import { SecureStoreEncrypted } from "./SecureStorage";
import authEventEmitter from "./auth-event-emitter";

const api = axios.create({
    baseURL: process.env.EXPO_PUBLIC_BACKEND_URL,
});

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        if (
            // eslint-disable-next-line eqeqeq
            error.response.status == 403 &&
            error.response?.data?.message === "Verificação facial pendente."
        ) {
            authEventEmitter.emit("facial-verification-required");
            return Promise.reject(error);
        }

        if (
            error.response &&
            // eslint-disable-next-line eqeqeq
            error.response.status == 401 &&
            error.response.data.message.toLowerCase() === "unauthorized" &&
            error.config &&
            !error.config.__isRetryRequest &&
            api.defaults.headers.common["Authorization"] != null
        ) {
            error.config.__isRetryRequest = true;

            console.log("refresh token");

            try {
                const refreshToken =
                    SecureStoreEncrypted.getItem("refreshToken");

                if (refreshToken) {
                    const response = await api.post("/auth/refresh-token", {
                        refreshToken: refreshToken,
                    });
                    const newAccessToken = response.data.access_token;

                    SecureStoreEncrypted.saveItem(
                        "accessToken",
                        newAccessToken,
                    );

                    api.defaults.headers.common["Authorization"] =
                        `Bearer ${newAccessToken}`;
                    error.config.headers["Authorization"] =
                        `Bearer ${newAccessToken}`;

                    return api(error.config);
                }
            } catch (refreshError: any) {
                console.error(
                    "Erro ao tentar renovar o token:",
                    refreshError.response.data,
                );
                return Promise.reject(refreshError);
            }
        }
        return Promise.reject(error);
    },
);

export const setAuthorizationHeader = async (force = false) => {
    if (!api.defaults.headers.common["Authorization"] || force) {
        const token = SecureStoreEncrypted.getItem("accessToken");
        if (token) {
            api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
        }
    }
};

export const removeAuthorizationHeader = () => {
    delete api.defaults.headers.common["Authorization"];
};

setAuthorizationHeader();

export default api;
