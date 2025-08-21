import { createContext, useContext, useState, useEffect } from "react";

import { useRouter } from "expo-router";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { SecureStoreEncrypted } from "@/utils/SecureStorage";
import api, {
    removeAuthorizationHeader,
    setAuthorizationHeader,
} from "@/utils/api";
import authEventEmitter from "@/utils/auth-event-emitter";

import {
    fetchUser,
    SignInData,
    signInApi,
} from "@/connection/auth/UserConnection";

import { useBioReminder } from "@/hooks/useBioReminder";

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
    wasProfessional: boolean;
    favoriteCount: number;
    messageCount: number;
    averageRating: number | null;
    verifiedAt: string | null;
    createdAt: string;
    lastAccessAt: string;
    price: number | null;
    hasEnrollment?: boolean;
    subcategories?: {
        id: number;
        name: string;
    }[];
    nickname?: string;
    invite?: boolean;
    isAwaitingApproval?: boolean;
};

type AuthContextData = {
    user: User | null | undefined;
    isAuthenticated: boolean;
    isSigningOut: boolean;
    loading: boolean;
    isFacialVerificationRequired: boolean;
    isEnrollmentRequired: boolean;
    isAwaitingApproval: boolean;
    signIn: (data: SignInData) => Promise<User | null>;
    signOut: () => Promise<void>;
    bioReminder: {
        showBioReminder: boolean;
        reminderCount: number;
        isDisabled: boolean;
        handleReminderClose: () => void;
        handleReminderComplete: () => void;
        handleReminderDisable: () => void;
    };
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
    const [isAwaitingApproval, setIsAwaitingApproval] = useState(false);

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
                return user;
            }

            if (
                session.isFacialVerificationNeeded &&
                !session.isFacialVerificationCompleted
            ) {
                setIsFacialVerificationRequired(true);
                return user;
            }

            if (
                user &&
                user.type === "PROFESSIONAL" &&
                user.isAwaitingApproval
            ) {
                setIsAwaitingApproval(true);
                return null;
            } else {
                setIsAwaitingApproval(false);
            }

            return user;
        },
        retry: false,
    });

    const bioReminder = useBioReminder(user?.bio);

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

    const signInMutation = useMutation<User | null, Error, SignInData>({
        mutationFn: async (data: SignInData) => {
            const { access_token, refresh_token } = await signInApi(data);

            SecureStoreEncrypted.saveItem("accessToken", access_token);
            SecureStoreEncrypted.saveItem("refreshToken", refresh_token);

            await setAuthorizationHeader();
            const userData = await fetchUser();

            if (!userData) {
                throw new Error("Failed to fetch user");
            }

            const { user, session } = userData;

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

            if (
                user &&
                user.type === "PROFESSIONAL" &&
                user.isAwaitingApproval
            ) {
                setIsAwaitingApproval(true);
                return null;
            } else {
                setIsAwaitingApproval(false);
            }

            return user;
        },
        onSuccess: async (user: User | null) => {
            if (user) {
                queryClient.setQueryData(["authenticatedUser"], user);
                authEventEmitter.emit("authenticated");
            }
            queryClient.invalidateQueries({
                queryKey: ["balance"],
                exact: true,
            });
        },
    });

    const signIn = async (data: SignInData): Promise<User | null> => {
        const user = await signInMutation.mutateAsync(data);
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
            authEventEmitter.emit("unauthenticated");
            setIsFacialVerificationRequired(false);
            setIsEnrollmentRequired(false);
            setIsAwaitingApproval(false);

            SecureStoreEncrypted.deleteItem("accessToken");
            SecureStoreEncrypted.deleteItem("refreshToken");
            queryClient.removeQueries({
                queryKey: ["balance"],
                exact: true,
            });
            queryClient.clear();
            removeAuthorizationHeader();

            router.replace("/(auth)/index");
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
                isAwaitingApproval,
                signIn,
                signOut,
                bioReminder,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    return useContext(AuthContext);
};
