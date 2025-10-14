import React, { useState, Dispatch, SetStateAction,  } from "react";

import { useRouter } from "expo-router";

import { Pressable, useToken } from "@/gluestackComponents";

import { useMutation } from "@tanstack/react-query";

import { ArrowLeft } from "lucide-react-native";

import { CancelPendingUser } from "@/connection/auth/PendingUserConnection";

import { useGoogleAuth } from "@/Context/GoogleAuthProvider";

import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { useSignupStore } from "@/stores/signupStore";

import { SecureStoreUnencrypted } from "@/utils/SecureStorage";

type BackLeftProps = {
    step?: number;
    setSteps?: Dispatch<SetStateAction<{ steps: any[]; activeStep: number }>>;
    email?: string | null;
    isAccountTypeStep?: boolean;
    onExitAdvanced?: () => void;
};

export const BackLeft = ({
    step,
    setSteps,
    email,
    isAccountTypeStep,
    onExitAdvanced,
}: BackLeftProps) => {
    const iconColor = useToken("colors", "iconColor");
    const router = useRouter();
    const { user: googleUser, signOut } = useGoogleAuth();
    const { setNeedsAdvancedSetup } = useSignupStore();

    const { mutateAsync: cancelEmailValidation } = useMutation({
        mutationFn: CancelPendingUser,
    });

    const [showConfirmation, setShowConfirmation] = useState(false);
    const [showAdvancedExit, setShowAdvancedExit] = useState(false);

    const verifiedEmail = !!email;

    const verifyIfShouldGoBack = () => {
        // If user is at Account Type step during advanced flow, ask to exit advanced
        if (isAccountTypeStep && setSteps) {
            setShowAdvancedExit(true);
            return;
        }
        if (verifiedEmail && (step === 2 || step === 1) && setSteps) {
            setShowConfirmation(true);
            return;
        }
        HandleGoBack();
    };

    const HandleGoBack = async () => {
        const cancelEmailValidated =
            verifiedEmail && (step === 2 || step === 1) && setSteps;
        const shouldSignOut = verifiedEmail && step === 2 && setSteps;

        if (cancelEmailValidated && !googleUser) {
            await cancelEmailValidation(email);
        }

        if (shouldSignOut && !googleUser) {
            SecureStoreUnencrypted.deleteItem("verified_email");
            setSteps((prev) => ({
                steps: prev.steps.map((s, index) => ({
                    ...s,
                    active: index === 0,
                })),
                activeStep: 0,
            }));
            return;
        } else if (shouldSignOut && googleUser) {
            await signOut();
            // @ts-expect-error
            router.replace("(auth)/");
            return;
        }

        if (step && setSteps) {
            if (step === 0) {
                router.back();
            }
            setSteps((prev) => ({
                steps: prev.steps.map((s, index) => ({
                    ...s,
                    active: index === step - 1,
                })),
                activeStep: step - 1,
            }));
            return;
        }

        router.back();
    };

    return (
        <>
            <Pressable
                p="$2"
                alignItems="center"
                justifyContent="center"
                rounded="$full"
                bgColor="$background100"
                onPress={verifyIfShouldGoBack}
            >
                <ArrowLeft size={20} color={iconColor} />
            </Pressable>
            <ConfirmationModal
                isOpen={showConfirmation}
                onClose={() => setShowConfirmation(false)}
                onConfirm={() => {
                    HandleGoBack();
                    setShowConfirmation(false);
                }}
                title="Deseja realmente voltar?"
                message={
                    !!googleUser
                        ? "Você realmente deseja sair da sua conta Google?"
                        : "Você realmente deseja alterar o email?"
                }
            />
            <ConfirmationModal
                isOpen={showAdvancedExit}
                onClose={() => setShowAdvancedExit(false)}
                onConfirm={async () => {
                    try {
                        setNeedsAdvancedSetup(false);
                        if (onExitAdvanced) {
                            onExitAdvanced();
                        } else {
                            router.replace("/signup-welcome");
                        }
                    } finally {
                        setShowAdvancedExit(false);
                    }
                }}
                confirmTextSize={14}
                cancelTextSize={14}
                title="Deseja desistir do cadastro avançado?"
                message="Você pode entrar no app sem completar agora. Deseja desistir do cadastro avançado ou continuar?"
                confirmText="Entrar sem cadastrar"
                cancelText="Continuar cadastro"
            />
        </>
    );
};
