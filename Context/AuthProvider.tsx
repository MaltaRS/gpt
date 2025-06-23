import { createContext, useContext, useState, useEffect } from "react";

import { useRouter } from "expo-router";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { SecureStoreEncrypted } from "@/utils/SecureStorage";
import { removeAuthorizationHeader, setAuthorizationHeader } from "@/utils/api";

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
    isFacialVerificationRequired: boolean;
    isEnrollmentRequired: boolean;
    signIn: (accessToken: string, refreshToken: string) => Promise<User | null>;
    signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
    children,
}) => {
    const router = useRouter();
    const queryClient = useQueryClient();

    const [isSigningOut, setIsSigningOut] = useState(false);
    const [isFacialVerificationRequired, setIsFacialVerificationRequired] =
        useState(false);
    const [isEnrollmentRequired, setIsEnrollmentRequired] = useState(false);

    const { data: user, isLoading } = useQuery<User | null>({
        queryKey: ["authenticatedUser"],
        queryFn: async () => {
            const data = await fetchUser();
            if (!data) return null;

            const { user, session } = data;

            if (
                user &&
                user.type === "PROFESSIONAL" &&
                user.hasEnrollment === false
            ) {
                setIsEnrollmentRequired(true);
                return null;
            }

            if (
                session.isFacialVerificationNeeded &&
                !session.isFacialVerificationCompleted
            ) {
                setIsFacialVerificationRequired(true);
                return null;
            }

            return user;
        },
        retry: false,
    });

    useEffect(() => {
        const handleForceLogout = () => {
            if (!isSigningOut) {
                signOut();
            }
        };

        authEventEmitter.on("force-logout", handleForceLogout);

        return () => {
            authEventEmitter.removeListener("force-logout", handleForceLogout);
        };
    }, [isSigningOut, router]);

    useEffect(() => {
        if (isEnrollmentRequired) {
            router.replace("/(auth)/signup");
        }
    }, [isEnrollmentRequired, router]);

    const signInMutation = useMutation<
        User | null,
        Error,
        { accessToken: string; refreshToken: string }
    >({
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
            const data = await fetchUser();
            if (!data) {
                throw new Error("Failed to fetch user");
            }

            const { user, session } = data;

            if (
                session.isFacialVerificationNeeded &&
                !session.isFacialVerificationCompleted
            ) {
                setIsFacialVerificationRequired(true);
            }

            // Apenas retornamos o usuário, sem interagir com o socket
            return user;
        },
        onSuccess: async (user: User | null) => {
            if (user) {
                queryClient.setQueryData(["authenticatedUser"], user);
                // Emitimos o evento SÓ QUANDO o usuário é validado com sucesso
                authEventEmitter.emit("authenticated");
            }
            queryClient.invalidateQueries({
                queryKey: ["balance"],
                exact: true,
            });
        },
    });

    const signIn = async (
        accessToken: string,
        refreshToken: string,
    ): Promise<User | null> => {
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
            // Emitimos o evento de desautenticação antes de limpar
            authEventEmitter.emit("unauthenticated");
            setIsFacialVerificationRequired(false); // Reseta o estado
            setIsEnrollmentRequired(false); // Reseta o estado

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
                isFacialVerificationRequired,
                isEnrollmentRequired,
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
