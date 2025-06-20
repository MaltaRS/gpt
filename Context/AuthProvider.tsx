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
            console.log("force-logout", isSigningOut);

            if (!isSigningOut) {
                signOut();
            }
        };

        authEventEmitter.on("force-logout", handleForceLogout);

        return () => {
            authEventEmitter.removeListener("force-logout", handleForceLogout);
        };
    }, [isSigningOut]);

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
            } catch (error) {
                console.error(
                    "Erro durante o logout no servidor, prosseguindo com o logout local:",
                    error,
                );
            }
        },
        onSettled: async () => {
            if (socket) {
                socket.io.opts.reconnection = false;

                await new Promise<void>((resolve, reject) => {
                    socket.on("disconnect", () => {
                        console.log(
                            "Socket desconectado com sucesso no cliente",
                        );
                        resolve();
                    });
                    socket.on("connect_error", (err) => {
                        console.error("Erro na desconexão:", err);
                        reject(err);
                    });
                    socket.disconnect();
                });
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
