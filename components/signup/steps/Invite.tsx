import React, { memo, useEffect, useRef, useState } from "react";

import { Link } from "expo-router";

import {
    VStack,
    Input,
    InputField,
    Text,
    HStack,
    Pressable,
} from "@/gluestackComponents";

import { useFormContext, Controller } from "react-hook-form";

import { useMutation } from "@tanstack/react-query";

import { GetInvitationByCode } from "@/connection/invite/InviteConnection";

import { Check } from "lucide-react-native";

import { Heading, Paragraph } from "@/components/typography";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { useSignupStore } from "@/stores/signupStore";

import { Colors } from "@/constants/Colors";

type StepInviteProps = {
    onProceedWithoutInvite: () => void;
};

export const StepInvite = memo(
    ({ onProceedWithoutInvite }: StepInviteProps) => {
        const {
            control,
            formState: { errors },
            setValue,
        } = useFormContext();

        const [showNoInviteDialog, setShowNoInviteDialog] = useState(false);
        const { setSignupBasicComplete, setProceedWithoutInviteRequested } =
            useSignupStore();
        const [inviteCode, setInviteCode] = useState("");
        const [inviteValidated, setInviteValidated] = useState(false);
        const lastValidatedCodeRef = useRef<string | null>(null);

        const validateInviteMutation = useMutation({
            mutationFn: (code: string) => GetInvitationByCode(code),
            onSuccess: (invitation) => {
                setInviteValidated(true);
                setValue("inviteCode", invitation.code);
                setValue("inviterId", invitation.inviterId);
                lastValidatedCodeRef.current = invitation.code;
            },
            onError: () => {
                setInviteValidated(false);
            },
        });

        useEffect(() => {
            const isEightUpperAlphaNum = /^[A-Z0-9]{8}$/.test(inviteCode);

            if (!isEightUpperAlphaNum) {
                setInviteValidated(false);
                return;
            }

            if (lastValidatedCodeRef.current === inviteCode) return;
            const timer = setTimeout(() => {
                if (!validateInviteMutation.isPending) {
                    validateInviteMutation.mutate(inviteCode);
                }
            }, 500);

            return () => clearTimeout(timer);
            // eslint-disable-next-line react-hooks/exhaustive-deps
        }, [inviteCode]);

        useEffect(() => {
            const isEightUpperAlphaNum = /^[A-Z0-9]{8}$/.test(inviteCode);

            if (
                isEightUpperAlphaNum &&
                !inviteValidated &&
                !validateInviteMutation.isPending
            ) {
                setValue("proceedWithoutInvite", false);
            } else if (inviteValidated) {
                setValue("proceedWithoutInvite", false);
            }
        }, [
            inviteCode,
            inviteValidated,
            validateInviteMutation.isPending,
            setValue,
        ]);

        return (
            <>
                <Heading>Você tem um código de convite?</Heading>
                <Paragraph mb="$4">
                    Se você foi convidado por alguém, insira o código aqui para
                    ganhar benefícios.
                </Paragraph>
                <VStack gap="$4">
                    <Controller
                        control={control}
                        name="inviteCode"
                        render={({
                            field: { onBlur, onChange, ref, value, disabled },
                        }) => (
                            <Input
                                variant="underlined"
                                isDisabled={disabled}
                                isInvalid={!!errors.inviteCode}
                            >
                                <InputField
                                    placeholder="Digite o código de convite"
                                    onChangeText={(text) => {
                                        const sanitized = text
                                            .toUpperCase()
                                            .replace(/[^A-Z0-9]/g, "")
                                            .slice(0, 8);
                                        onChange(sanitized);
                                        setInviteCode(sanitized);
                                        setInviteValidated(false);
                                        // Zera inviterId caso o usuário edite o código
                                        setValue("inviterId", undefined);
                                    }}
                                    onBlur={onBlur}
                                    value={value}
                                    ref={ref}
                                    autoCapitalize="characters"
                                    maxLength={8}
                                    flex={1}
                                />
                            </Input>
                        )}
                    />
                    {errors.inviteCode?.message &&
                        typeof errors.inviteCode.message === "string" && (
                            <Text color="$negative" fontSize="$md" mt="-$2">
                                {errors.inviteCode.message}
                            </Text>
                        )}

                    {inviteCode.length === 8 &&
                        !validateInviteMutation.isPending &&
                        !inviteValidated && (
                            <Text color="$negative" fontSize="$sm">
                                Código de convite inválido.
                            </Text>
                        )}

                    {inviteValidated && (
                        <HStack gap="$2" alignItems="center">
                            <Check size={20} color={Colors.positive} />
                            <Text color="$positive" fontSize="$md">
                                Código de convite válido!
                            </Text>
                        </HStack>
                    )}

                    <HStack gap="$3" mt="$2" justifyContent="center">
                        <Pressable onPress={() => setShowNoInviteDialog(true)}>
                            <Text    
                                size="sm"
                                textAlign="center"
                                mt="$2"
                                textDecorationColor="$primaryDefault"
                                textDecorationLine="underline"
                                color="$primaryDefault"
                                >
                                Não tenho convite
                            </Text>
                        </Pressable>
                    </HStack>
                </VStack>

                <ConfirmationModal
                    isOpen={showNoInviteDialog}
                    onClose={() => setShowNoInviteDialog(false)}
                    onConfirm={() => {
                        setValue("inviteCode", undefined);
                        setValue("inviterId", undefined);
                        setValue("proceedWithoutInvite", true);
                        setSignupBasicComplete(true);
                        setProceedWithoutInviteRequested(true);
                        setShowNoInviteDialog(false);
                        onProceedWithoutInvite();
                    }}
                    confirmTextSize={14}
                    cancelTextSize={14}
                    showCloseButton
                    confirmText="Prosseguir sem convite"
                    cancelText="Esperar convite"
                    title="Sem convite"
                    message="Você pode esperar por um convite ou continuar sem ele agora."
                />
            </>
        );
    },
);

StepInvite.displayName = "StepInvite";
