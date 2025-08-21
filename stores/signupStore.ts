import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { SecureStoreEncrypted } from "@/utils/SecureStorage";

type SignupValues = {
    email?: string;
    password?: string;
    confirm_password?: string;
    name?: string;
    nickname?: string;
    useNickname?: boolean;
    country?: string;
    birthDate?: string;
    gender?: "MALE" | "FEMALE" | "TRANS_MALE" | "TRANS_FEMALE" | "NON_BINARY";
    pronouns?: "HE" | "SHE";
    username?: string;
    type?: "REGULAR" | "PROFESSIONAL";
    document?: string;
    inviteCode?: string;
    inviterId?: number;
    categories?: number[];
    interests?: string[];
};

type SignupStoreState = {
    values: SignupValues;
    needsAdvancedSetup: boolean;
    signupBasicComplete: boolean;
    basicUserCreated: boolean;
    awaitingApproval: boolean;
    proceedWithoutInviteRequested: boolean;
    setValues: (values: Partial<SignupValues>) => void;
    setValue: <K extends keyof SignupValues>(
        key: K,
        value: SignupValues[K],
    ) => void;
    setNeedsAdvancedSetup: (value: boolean) => void;
    setSignupBasicComplete: (value: boolean) => void;
    setBasicUserCreated: (value: boolean) => void;
    setAwaitingApproval: (value: boolean) => void;
    setProceedWithoutInviteRequested: (value: boolean) => void;
    resetAll: () => void;
    clearStorage: () => void;
};

const encryptedStorage = {
    getItem: (name: string): string | null =>
        SecureStoreEncrypted.getItem(name),
    setItem: (name: string, value: string): void =>
        SecureStoreEncrypted.saveItem(name, value),
    removeItem: (name: string): void => SecureStoreEncrypted.deleteItem(name),
};

export const useSignupStore = create<SignupStoreState>()(
    persist(
        (set, get) => ({
            values: {},
            needsAdvancedSetup: false,
            signupBasicComplete: false,
            basicUserCreated: false,
            awaitingApproval: false,
            proceedWithoutInviteRequested: false,
            setValues: (values) =>
                set((state) => ({ values: { ...state.values, ...values } })),
            setValue: (key, value) =>
                set((state) => ({ values: { ...state.values, [key]: value } })),
            setNeedsAdvancedSetup: (value) =>
                set(() => ({ needsAdvancedSetup: value })),
            setSignupBasicComplete: (value) =>
                set(() => ({ signupBasicComplete: value })),
            setBasicUserCreated: (value) =>
                set(() => ({ basicUserCreated: value })),
            setAwaitingApproval: (value) =>
                set(() => ({ awaitingApproval: value })),
            setProceedWithoutInviteRequested: (value) =>
                set(() => ({ proceedWithoutInviteRequested: value })),
            resetAll: () =>
                set(() => ({
                    values: {},
                    needsAdvancedSetup: false,
                    signupBasicComplete: false,
                    basicUserCreated: false,
                    awaitingApproval: false,
                    proceedWithoutInviteRequested: false,
                })),
            clearStorage: () => {
                // Limpa o estado em memória
                set(() => ({
                    values: {},
                    needsAdvancedSetup: false,
                    signupBasicComplete: false,
                    basicUserCreated: false,
                    awaitingApproval: false,
                    proceedWithoutInviteRequested: false,
                }));
                // Limpa o armazenamento persistido
                SecureStoreEncrypted.deleteItem("signup-store");
            },
        }),
        {
            name: "signup-store",
            storage: createJSONStorage(() => encryptedStorage as any),
            partialize: (state) => ({
                values: state.values,
                needsAdvancedSetup: state.needsAdvancedSetup,
                signupBasicComplete: state.signupBasicComplete,
                basicUserCreated: state.basicUserCreated,
                awaitingApproval: state.awaitingApproval,
                proceedWithoutInviteRequested:
                    state.proceedWithoutInviteRequested,
            }),
        },
    ),
);
