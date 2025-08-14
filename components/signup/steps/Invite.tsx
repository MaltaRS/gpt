import React, { memo, useState } from "react";

import {
    VStack,
    Input,
    InputField,
    InputSlot,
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

import { Colors } from "@/constants/Colors";

export const StepInvite = memo(() => {
    const {
        control,
        formState: { errors },
        setValue,
    } = useFormContext();

    const [showNoInviteDialog, setShowNoInviteDialog] = useState(false);
    const [inviteCode, setInviteCode] = useState("");
    const [inviteValidated, setInviteValidated] = useState(false);

    const validateInviteMutation = useMutation({
        mutationFn: (code: string) => GetInvitationByCode(code),
        onSuccess: (invitation) => {
            setInviteValidated(true);
            setValue("inviteCode", invitation.code);
            setValue("inviterId", invitation.inviterId);
        },
        onError: () => {
            setInviteValidated(false);
        },
    });

    const handleValidateInvite = async () => {
        if (!inviteCode.trim()) {
            setShowNoInviteDialog(true);
            return;
        }

        try {
            await validateInviteMutation.mutateAsync(inviteCode.trim());
        } catch (error) {
            console.error("Erro ao validar convite:", error);
        }
    };

    return (
        <>
            <Heading size="xl">Você tem um código de convite?</Heading>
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
                            size="lg"
                            isDisabled={disabled}
                            isInvalid={!!errors.inviteCode}
                            $invalid-borderColor="$negative"
                        >
                            <InputField
                                placeholder="Digite o código de convite"
                                onChangeText={(text) => {
                                    onChange(text);
                                    setInviteCode(text);
                                    setInviteValidated(false);
                                    // Zera inviterId caso o usuário edite o código
                                    setValue("inviterId", undefined);
                                }}
                                onBlur={onBlur}
                                value={value}
                                ref={ref}
                                autoCapitalize="characters"
                                flex={1}
                            />
                            <InputSlot pr="$2">
                                <Pressable
                                    onPress={handleValidateInvite}
                                    disabled={validateInviteMutation.isPending}
                                    $disabled={{ opacity: 0.5 }}
                                >
                                    <Paragraph color="$primaryDefault">
                                        {validateInviteMutation.isPending
                                            ? "Validando..."
                                            : "Validar"}
                                    </Paragraph>
                                </Pressable>
                            </InputSlot>
                        </Input>
                    )}
                />
                {errors.inviteCode?.message &&
                    typeof errors.inviteCode.message === "string" && (
                        <Text color="$negative" fontSize="$md" mt="-$2">
                            {errors.inviteCode.message}
                        </Text>
                    )}

                {/* Erro específico quando o código não foi validado mas é necessário */}
                {!inviteValidated && !!inviteCode && (
                    <Text color="$negative" fontSize="$sm">
                        Valide o código de convite antes de continuar.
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
                        <Paragraph color="$primaryDefault">
                            Não tenho convite
                        </Paragraph>
                    </Pressable>
                </HStack>
            </VStack>

            <ConfirmationModal
                isOpen={showNoInviteDialog}
                onClose={() => setShowNoInviteDialog(false)}
                onConfirm={() => setShowNoInviteDialog(false)}
                showCloseButton={false}
                confirmText="Entendi"
                title="Aguardar Convite"
                message="Para prosseguir você precisará aguardar ser convidado por alguém."
            />
        </>
    );
});

StepInvite.displayName = "StepInvite";
