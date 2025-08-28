import React, { useState } from "react";
import { useRouter } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import {
    VStack,
    HStack,
    Text,
    Button,
    ButtonText,
    Spinner,
    Input,
    InputField,
} from "@/gluestackComponents";

import { BaseContainer } from "@/components/ui/BaseContainer";
import HeaderContainer from "@/components/ui/HeaderContainer";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";

import { changePassword } from "@/connection/auth/UserConnection";
import { toast } from "burnt";
import { useAuth } from "@/Context/AuthProvider";

const changePasswordSchema = z
    .object({
        currentPassword: z.string().min(1, "Senha atual é obrigatória"),
        newPassword: z
            .string()
            .min(6, "Nova senha deve ter pelo menos 6 caracteres")
            .regex(
                /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                "Nova senha deve conter pelo menos uma letra minúscula, uma maiúscula e um número",
            ),
        confirmPassword: z
            .string()
            .min(1, "Confirmação de senha é obrigatória"),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
        message: "As senhas não coincidem",
        path: ["confirmPassword"],
    });

type ChangePasswordForm = z.infer<typeof changePasswordSchema>;

export default function ChangePasswordScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [showConfirmationModal, setShowConfirmationModal] = useState(false);

    const {
        control,
        handleSubmit,
        formState: { errors },
        reset,
    } = useForm<ChangePasswordForm>({
        resolver: zodResolver(changePasswordSchema),
    });

    const onSubmit = async (data: ChangePasswordForm) => {
        setIsLoading(true);

        try {
            const result = await changePassword({
                currentPassword: data.currentPassword,
                newPassword: data.newPassword,
            });

            if (result.success) {
                setShowConfirmationModal(true);
            } else {
                toast({
                    title: "Erro",
                    message: result.message,
                    preset: "error",
                    haptic: "error",
                });
            }
        } catch (error) {
            console.error("Erro ao alterar senha:", error);
            toast({
                title: "Erro",
                message: "Erro inesperado. Tente novamente.",
                preset: "error",
                haptic: "error",
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleCloseModal = () => {
        setShowConfirmationModal(false);
        reset();
        router.back();
    };

    return (
        <BaseContainer>
            <VStack flex={1} gap="$4">
                <HeaderContainer title="Alterar Senha" />

                <VStack gap="$4" mt="$6" px="$4">
                    <VStack gap="$2">
                        <Text
                            size="sm"
                            fontWeight="$medium"
                            color="$textLight700"
                        >
                            Senha Atual
                        </Text>
                        <Controller
                            control={control}
                            name="currentPassword"
                            render={({ field: { onChange, value } }) => (
                                <Input
                                    variant="rounded"
                                    bgColor="$gray100"
                                    size="md"
                                    borderWidth={errors.currentPassword ? 1 : 0}
                                    borderColor={
                                        errors.currentPassword
                                            ? "$red500"
                                            : "transparent"
                                    }
                                >
                                    <InputField
                                        placeholder="Digite sua senha atual"
                                        value={value || ""}
                                        onChangeText={onChange}
                                        secureTextEntry
                                        bgColor="$gray100"
                                    />
                                </Input>
                            )}
                        />
                        {errors.currentPassword && (
                            <Text size="xs" color="$red500">
                                {errors.currentPassword.message}
                            </Text>
                        )}
                    </VStack>

                    <VStack gap="$2">
                        <Text
                            size="sm"
                            fontWeight="$medium"
                            color="$textLight700"
                        >
                            Nova Senha
                        </Text>
                        <Controller
                            control={control}
                            name="newPassword"
                            render={({ field: { onChange, value } }) => (
                                <Input
                                    variant="rounded"
                                    bgColor="$gray100"
                                    size="md"
                                    borderWidth={errors.newPassword ? 1 : 0}
                                    borderColor={
                                        errors.newPassword
                                            ? "$red500"
                                            : "transparent"
                                    }
                                >
                                    <InputField
                                        placeholder="Digite sua nova senha"
                                        value={value || ""}
                                        onChangeText={onChange}
                                        secureTextEntry
                                        bgColor="$gray100"
                                    />
                                </Input>
                            )}
                        />
                        {errors.newPassword && (
                            <Text size="xs" color="$red500">
                                {errors.newPassword.message}
                            </Text>
                        )}
                    </VStack>

                    <VStack gap="$2">
                        <Text
                            size="sm"
                            fontWeight="$medium"
                            color="$textLight700"
                        >
                            Confirmar Nova Senha
                        </Text>
                        <Controller
                            control={control}
                            name="confirmPassword"
                            render={({ field: { onChange, value } }) => (
                                <Input
                                    variant="rounded"
                                    bgColor="$gray100"
                                    size="md"
                                    borderWidth={errors.confirmPassword ? 1 : 0}
                                    borderColor={
                                        errors.confirmPassword
                                            ? "$red500"
                                            : "transparent"
                                    }
                                >
                                    <InputField
                                        placeholder="Confirme sua nova senha"
                                        value={value || ""}
                                        onChangeText={onChange}
                                        secureTextEntry
                                        bgColor="$gray100"
                                    />
                                </Input>
                            )}
                        />
                        {errors.confirmPassword && (
                            <Text size="xs" color="$red500">
                                {errors.confirmPassword.message}
                            </Text>
                        )}
                    </VStack>

                    <VStack
                        gap="$2"
                        mt="$4"
                        p="$3"
                        bg="$backgroundLight100"
                        borderRadius="$md"
                    >
                        <Text
                            size="xs"
                            fontWeight="$medium"
                            color="$textLight600"
                        >
                            Dicas de Segurança:
                        </Text>
                        <Text size="xs" color="$textLight500">
                            • Use pelo menos 6 caracteres
                        </Text>
                        <Text size="xs" color="$textLight500">
                            • Inclua letras maiúsculas, minúsculas e números
                        </Text>
                        <Text size="xs" color="$textLight500">
                            • Evite senhas óbvias ou informações pessoais
                        </Text>
                    </VStack>

                    <Button
                        size="lg"
                        variant="solid"
                        action="primary"
                        onPress={handleSubmit(onSubmit)}
                        isDisabled={isLoading}
                        mt="$6"
                    >
                        {isLoading ? (
                            <HStack gap="$2" alignItems="center">
                                <Spinner size="small" color="$white" />
                                <ButtonText>Alterando...</ButtonText>
                            </HStack>
                        ) : (
                            <ButtonText>Alterar Senha</ButtonText>
                        )}
                    </Button>
                </VStack>
            </VStack>

            <ConfirmationModal
                isOpen={showConfirmationModal}
                title="Alteração de Senha"
                message={`Enviamos um email para ${user?.email || "seu email"} com instruções para confirmar a alteração da senha. Verifique sua caixa de entrada e siga as instruções no email para completar o processo.`}
                onConfirm={handleCloseModal}
                onClose={handleCloseModal}
                confirmText="Entendi"
                showCloseButton={false}
            />
        </BaseContainer>
    );
}
