import { createContext, useContext, useState, useEffect } from "react";

import { useRouter } from "expo-router";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { SecureStoreEncrypted } from "@/utils/SecureStorage";
import { removeAuthorizationHeader, setAuthorizationHeader } from "@/utils/api";

import { useSocket } from "./SocketProvider";

import { fetchUser } from "@/connection/auth/UserConnection";
import api from "@/utils/api";
import authEventEmitter from "@/utils/auth-event-emitter";

export type User = {
    id: string;
    uuid: string;
    name: string;
    username: string;
    email: string;
    icon: string | null;
    type: string;
    bio: string | null;
    about: string | null;
    gender: "MALE" | "FEMALE";
    links: {
        name: string;
        url: string;
    }[];
    tags: string[];
    interests: string[];
    subcategories?: {
        id: number;
        name: string;
    }[];
    verifiedAt: string | null;
    createdAt: string;
    lastAccessAt: string;
    price: number | null;
    invite?: boolean;
    hasEnrollment: boolean;
};

type AuthContextData = {
    user: User | null | undefined;
    isAuthenticated: boolean;
    isSigningOut: boolean;
    loading: boolean;
    signIn: (accessToken: string, refreshToken: string) => Promise<User>;
    signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
    children,
}) => {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { socket, recreate } = useSocket();

    const [isSigningOut, setIsSigningOut] = useState(false);

    const { data: user, isLoading } = useQuery<User | null>({
        queryKey: ["authenticatedUser"],
        queryFn: fetchUser,
        retry: false,
    });

    useEffect(() => {
        const handleForceLogout = () => {
            if (!isSigningOut) {
                signOut();
            }
        };

        const handleFacialVerification = () => {
            router.push("/(auth)/facial-verification");
        };

        authEventEmitter.on("force-logout", handleForceLogout);
        authEventEmitter.on(
            "facial-verification-required",
            handleFacialVerification,
        );

        return () => {
            authEventEmitter.removeListener("force-logout", handleForceLogout);
            authEventEmitter.removeListener(
                "facial-verification-required",
                handleFacialVerification,
            );
        };
    }, [isSigningOut, router]);

    useEffect(() => {
        if (
            user &&
            user.type === "PROFESSIONAL" &&
            user.hasEnrollment === false
        ) {
            router.replace("/(auth)/signup");
        }
    }, [user, router]);

    const signInMutation = useMutation({
        mutationFn: async ({
            accessToken,
            refreshToken,
        }: {
            accessToken: string;
            refreshToken: string;
        }) => {
            SecureStoreEncrypted.saveItem("accessToken", accessToken);
            SecureStoreEncrypted.saveItem("refreshToken", refreshToken);

            await setAuthorizationHeader();
            const user = await fetchUser();
            if (!user) {
                throw new Error("Failed to fetch user");
            }
            await recreate();
            return user;
        },
        onSuccess: async (user: User) => {
            queryClient.setQueryData(["authenticatedUser"], user);
            queryClient.invalidateQueries({
                queryKey: ["balance"],
                exact: true,
            });
        },
    });

    const signIn = async (
        accessToken: string,
        refreshToken: string,
    ): Promise<User> => {
        const user = await signInMutation.mutateAsync({
            accessToken,
            refreshToken,
        });
        return user;
    };

    const signOutMutation = useMutation({
        mutationFn: async () => {
            try {
                await api.post("/auth/logout");
            } catch (error: any) {
                console.error(
                    "Server-side logout failed, proceeding with client cleanup:",
                    error.response.data,
                );
            }
        },
        onSettled: async () => {
            if (socket) {
                socket.io.opts.reconnection = false;
                socket.disconnect();
                console.log("Socket disconnect commanded.");
            }

            SecureStoreEncrypted.deleteItem("accessToken");
            SecureStoreEncrypted.deleteItem("refreshToken");
            queryClient.removeQueries({
                queryKey: ["balance"],
                exact: true,
            });
            queryClient.clear();
            removeAuthorizationHeader();

            // @ts-expect-error
            router.replace("(auth)/");
        },
    });

    const signOut = async () => {
        setIsSigningOut(true);
        try {
            await signOutMutation.mutateAsync();
        } catch (error) {
            console.error("Erro durante o signOut:", error);
        } finally {
            setIsSigningOut(false);
        }
    };

    const isAuthenticated = !!user;

    return (
        <AuthContext.Provider
            value={{
                user,
                isAuthenticated,
                isSigningOut,
                loading: isLoading,
                signIn,
                signOut,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    return useContext(AuthContext);
};
