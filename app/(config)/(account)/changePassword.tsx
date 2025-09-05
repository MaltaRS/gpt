import React, { useState } from "react";
import { useRouter } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Colors } from "@/constants/Colors";
import { TouchableOpacity } from "react-native";
import { Eye, EyeOff } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import {
    VStack,
    HStack,
    Text,
    Button,
    ButtonText,
    Spinner,
    Input,
    InputField,
    InputSlot,
    ScrollView,
} from "@/gluestackComponents";

import { BaseContainer } from "@/components/ui/BaseContainer";
import HeaderContainer from "@/components/ui/HeaderContainer";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";

import { changePassword } from "@/connection/auth/UserConnection";
import { toast } from "burnt";
import { useAuth } from "@/Context/AuthProvider";
import { Title } from "@/components/typography";
import { Notice } from "@/components/ui/Notice";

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
        confirmPassword: z.string().min(1, "Confirmação de senha é obrigatória"),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
        message: "As senhas não coincidem",
        path: ["confirmPassword"],
    });

type ChangePasswordForm = z.infer<typeof changePasswordSchema>;

export default function ChangePasswordScreen() {
    const { t } = useTranslation();
    const router = useRouter();
    const { user } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [showConfirmationModal, setShowConfirmationModal] = useState(false);
    
    // Estados para controlar a visibilidade das senhas
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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

    // Componente para o ícone de toggle de visibilidade
    const PasswordToggleIcon = ({ 
        isVisible, 
        onToggle 
    }: { 
        isVisible: boolean; 
        onToggle: () => void; 
    }) => (
        <TouchableOpacity onPress={onToggle} style={{ padding: 8 }}>
            {isVisible ? (
                <EyeOff size={20} color={Colors.gray500} />
            ) : (
                <Eye size={20} color={Colors.gray500} />
            )}
        </TouchableOpacity>
    );

    return (
        <BaseContainer>
            <HeaderContainer title={t("changePassword.title", "Change Password")} />


            <VStack flex={1} position="relative">
                <VStack gap="$4" mt="$6">
                    <VStack gap="$2">
                        <Title size="sm">Senha Atual</Title>
                        <Controller
                            control={control}
                            name="currentPassword"
                            render={({ field: { onChange, value } }) => (
                                <Input 
                                    variant="outline" 
                                    isInvalid={!!errors.currentPassword}
                                >
                                    <InputField 
                                        placeholder="Digite sua senha atual"
                                        value={value || ""}
                                        onChangeText={onChange}
                                        secureTextEntry={!showCurrentPassword}
                                        autoCapitalize="none"
                                    />
                                    <InputSlot pr="$3">
                                        <PasswordToggleIcon
                                            isVisible={showCurrentPassword}
                                            onToggle={() => setShowCurrentPassword(!showCurrentPassword)}
                                        />
                                    </InputSlot>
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
                        <Title size="sm">Nova senha</Title>
                        <Controller
                            control={control}
                            name="newPassword"
                            render={({ field: { onChange, value } }) => (
                                <Input 
                                    isInvalid={!!errors.newPassword}
                                    variant="outline"
                                >
                                    <InputField
                                        placeholder="Digite sua nova senha"
                                        value={value || ""}
                                        onChangeText={onChange}
                                        secureTextEntry={!showNewPassword}
                                        autoCapitalize="none"
                                    />
                                    <InputSlot pr="$3">
                                        <PasswordToggleIcon
                                            isVisible={showNewPassword}
                                            onToggle={() => setShowNewPassword(!showNewPassword)}
                                        />
                                    </InputSlot>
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
                        <Title size="sm">Confirmar nova senha</Title>
                        <Controller
                            control={control}
                            name="confirmPassword"
                            render={({ field: { onChange, value } }) => (
                                <Input 
                                    isInvalid={!!errors.confirmPassword}
                                    variant="outline"
                                >
                                    <InputField
                                        placeholder="Confirme sua nova senha"
                                        value={value || ""}
                                        onChangeText={onChange}
                                        secureTextEntry={!showConfirmPassword}
                                        autoCapitalize="none"
                                    />
                                    <InputSlot pr="$3">
                                        <PasswordToggleIcon
                                            isVisible={showConfirmPassword}
                                            onToggle={() => setShowConfirmPassword(!showConfirmPassword)}
                                        />
                                    </InputSlot>
                                </Input>
                            )}
                        />
                        {errors.confirmPassword && (
                            <Text size="xs" color="$red500">
                                {errors.confirmPassword.message}
                            </Text>
                        )}
                    </VStack>
                </VStack>
                
                <VStack marginTop={40}>
                    <Notice
                        title="Dicas de Segurança:"
                        description={"• Use pelo menos 6 caracteres\n• Inclua letras maiúsculas, minúsculas e números\n• Evite senhas óbvias ou informações pessoais"}
                        iconName="alert-circle"
                    />
                </VStack>

                <VStack
                    position="absolute"
                    bottom={0}
                    left={0}
                    right={0}
                    backgroundColor="$white"
                    pb="$6"
                >
                    <Button
                        size="lg"
                        variant="solid"
                        action="primary"
                        onPress={handleSubmit(onSubmit)}
                        isDisabled={isLoading}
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

