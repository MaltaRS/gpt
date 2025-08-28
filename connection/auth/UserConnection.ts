import { User } from "@/Context/AuthProvider";

import api, { setAuthorizationHeader } from "@/utils/api";

type FetchUserByIdResponse = {
    user: User;
    isBlocked: boolean;
    isFavorited: boolean;
    last7Days: Last7Days;
};

type UpdateProfileData = {
    name?: string;
    username?: string;
    bio?: string;
    about?: string;
    icon?: string;
    categories?: number[];
    tags?: string[];
    interests?: string[];
    documentType?: string;
    gender?: "MALE" | "FEMALE";
    document?: string;
    links?: {
        name: string;
        url: string;
    }[];
};

export type SignInData = {
    email?: string;
    username?: string;
    password: string;
    providerName?: string;
    providerToken?: string;
};

export type SessionState = {
    user: User | null;
    session: {
        isFacialVerificationNeeded: boolean;
        isFacialVerificationCompleted: boolean;
    };
};

export type Last7Days = {
    favorites: number;
    favoritesVariation: number;
    rating: number;
    ratingVariation: number;
    views: number;
    viewsVariation: number;
    messages: number;
    messagesVariation: number;
};

export const fetchUser = async (): Promise<SessionState | null> => {
    try {
        await setAuthorizationHeader(true);

        const { data } = await api.get<SessionState>("/session/me");

        const { user } = data;

        // @ts-expect-error
        if (user?.UserSubcategory) {
            // @ts-expect-error
            user.subcategories = user.UserSubcategory.map((s: any) => {
                return {
                    id: s.subcategory.id,
                    name: s.subcategory.name,
                };
            });
            // @ts-expect-error
            delete user.UserSubcategory;
        }
        return data;
    } catch (error: any) {
        return null;
    }
};

export const GetUserProfile = async (
    userId: string,
    search?: string,
): Promise<FetchUserByIdResponse | null> => {
    try {
        const url = `/user/${search ? "search" : "details"}/${userId}${
            search ? "/profile-views" : ""
        }`;

        await setAuthorizationHeader();
        const response = await api.get<FetchUserByIdResponse>(url);
        return response.data;
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (_) {
        return null;
    }
};

export const signInApi = async (
    data: SignInData,
): Promise<{
    access_token: string;
    refresh_token: string;
}> => {
    const response = await api.post("/auth/token", {
        email: data.email,
        username: data.username,
        password: data.password,
        providerName: data.providerName,
        providerToken: data.providerToken,
    });
    return response.data;
};

export const getUserStatistics = async (): Promise<any> => {
    const { data } = await api.get(`/user/statistics`);
    return data;
};

// Adicionar esta função ao arquivo existente
export const changePassword = async ({
    currentPassword,
    newPassword,
}: {
    currentPassword: string;
    newPassword: string;
}): Promise<{
    success: boolean;
    message: string;
}> => {
    try {
        await setAuthorizationHeader();

        const response = await api.patch("/user/change-password", {
            currentPassword,
            newPassword,
        });

        return {
            success: response.status === 200,
            message: response.data.message,
        };
    } catch (error: any) {
        console.error("Erro ao alterar senha:", error.response?.data);

        return {
            success: false,
            message:
                error.response?.data?.message ||
                "Erro ao alterar senha. Tente novamente.",
        };
    }
};

export const isUserBlocked = async (blockedId: string): Promise<boolean> => {
    const { data } = await api.get(`/user/blocked/${blockedId}`);
    return data.isBlocked;
};

export const blockUser = async (blockedId: string) => {
    await api.post(`/user/block/${blockedId}`);
};

export const unblockUser = async (blockedId: string) => {
    await api.delete(`/user/unblock/${blockedId}`);
};

export const updateProfileImage = async (icon: string): Promise<any> => {
    await setAuthorizationHeader();
    const response = await api.put("/user", { icon });
    return response.data;
};

export const updateProfile = async (data: UpdateProfileData): Promise<any> => {
    await setAuthorizationHeader();
    const response = await api.put("/user", data);
    return response.data;
};

export const updateUserAccountType = async (
    type: "REGULAR" | "PROFESSIONAL",
): Promise<any> => {
    await setAuthorizationHeader();
    const response = await api.put("/user/account-type", { type });
    return response.data;
};

export const completeFacialVerification = async (): Promise<{
    message: string;
}> => {
    await setAuthorizationHeader();
    const { data } = await api.post("/auth/session/verify-facial");
    return data;
};

export const getBlockedUsers = async (): Promise<User[]> => {
    const response = await api.get("/user/blocked");

    return response.data;
};
