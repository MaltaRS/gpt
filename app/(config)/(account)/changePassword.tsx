import React, { useState } from "react";
import { TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";
import {
  VStack,
  HStack,
  Text,
  ButtonText,
  Spinner,
  Input,
  InputField,
  InputSlot,
  useToken,
  Icon
} from "@/gluestackComponents";

import { BaseContainer } from "@/components/ui/BaseContainer";
import HeaderContainer from "@/components/ui/HeaderContainer";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";

import { changePassword } from "@/connection/auth/UserConnection";
import { toast } from "burnt";
import { useAuth } from "@/Context/AuthProvider";
import { Title } from "@/components/typography";
import { Notice } from "@/components/ui/Notice";

const changePasswordSchema = (t: any) =>
  z
    .object({
      currentPassword: z
        .string()
        .min(1, t("changePasswordScreen.fields.current.required")),
      newPassword: z
        .string()
        .min(6, t("changePasswordScreen.fields.new.minLength"))
        .regex(
          /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
          t("changePasswordScreen.fields.new.regex")
        ),
      confirmPassword: z
        .string()
        .min(1, t("changePasswordScreen.fields.confirm.required")),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
      message: t("changePasswordScreen.fields.confirm.mismatch"),
      path: ["confirmPassword"],
    });

type ChangePasswordForm = z.infer<ReturnType<typeof changePasswordSchema>>;

export default function ChangePasswordScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // cor real para ícones RN
  const gray500 = useToken("colors", "gray500");

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ChangePasswordForm>({
    resolver: zodResolver(changePasswordSchema(t)),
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
          title: t("common.error"),
          message: result.message,
          preset: "error",
          haptic: "error",
        });
      }
    } catch (error) {
      console.error("Erro ao alterar senha:", error);
      toast({
        title: t("common.error"),
        message: t("changePasswordScreen.errors.unexpected"),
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

  const PasswordToggleIcon = ({
    isVisible,
    onToggle,
  }: {
    isVisible: boolean;
    onToggle: () => void;
  }) => (
    <TouchableOpacity onPress={onToggle} style={{ padding: 8 }}>
      {isVisible ? 
      <Icon as={EyeOff} />   
      : 
      <Icon as={Eye}  /> 
      }
    </TouchableOpacity>
  );

  return (
    <BaseContainer>
      <HeaderContainer title={t("changePasswordScreen.title")} />

      <VStack flex={1} position="relative">
        <VStack gap="$4" mt="$6">
          <VStack gap="$2">
            <Title size="sm">
              {t("changePasswordScreen.fields.current.label")}
            </Title>
            <Controller
              control={control}
              name="currentPassword"
              render={({ field: { onChange, value } }) => (
                <Input variant="outline" isInvalid={!!errors.currentPassword}>
                  <InputField
                    placeholder={t("changePasswordScreen.fields.current.placeholder")}
                    value={value || ""}
                    onChangeText={onChange}
                    secureTextEntry={!showCurrentPassword}
                    autoCapitalize="none"
                  />
                  <InputSlot pr="$3">
                    <PasswordToggleIcon
                      isVisible={showCurrentPassword}
                      onToggle={() => setShowCurrentPassword((v) => !v)}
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
            <Title size="sm">
              {t("changePasswordScreen.fields.new.label")}
            </Title>
            <Controller
              control={control}
              name="newPassword"
              render={({ field: { onChange, value } }) => (
                <Input variant="outline" isInvalid={!!errors.newPassword}>
                  <InputField
                    placeholder={t("changePasswordScreen.fields.new.placeholder")}
                    value={value || ""}
                    onChangeText={onChange}
                    secureTextEntry={!showNewPassword}
                    autoCapitalize="none"
                  />
                  <InputSlot pr="$3">
                    <PasswordToggleIcon
                      isVisible={showNewPassword}
                      onToggle={() => setShowNewPassword((v) => !v)}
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
            <Title size="sm">
              {t("changePasswordScreen.fields.confirm.label")}
            </Title>
            <Controller
              control={control}
              name="confirmPassword"
              render={({ field: { onChange, value } }) => (
                <Input variant="outline" isInvalid={!!errors.confirmPassword}>
                  <InputField
                    placeholder={t("changePasswordScreen.fields.confirm.placeholder")}
                    value={value || ""}
                    onChangeText={onChange}
                    secureTextEntry={!showConfirmPassword}
                    autoCapitalize="none"
                  />
                  <InputSlot pr="$3">
                    <PasswordToggleIcon
                      isVisible={showConfirmPassword}
                      onToggle={() => setShowConfirmPassword((v) => !v)}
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

        <VStack mt={40}>
          <Notice
            title={t("changePasswordScreen.notice.title")}
            description={t("changePasswordScreen.notice.description")}
            iconName="alert-circle"
          />
        </VStack>

        <VStack
          position="absolute"
          bottom={0}
          left={0}
          right={0}
          backgroundColor="$background0"
          pb="$6"
        >
          <Button onPress={handleSubmit(onSubmit)} isDisabled={isLoading}>
            {isLoading ? (
              <HStack gap="$2" alignItems="center">
                <Spinner size="small" />
                <ButtonText>
                  {t("changePasswordScreen.button.submitting")}
                </ButtonText>
              </HStack>
            ) : (
              <ButtonText>{t("changePasswordScreen.button.submit")}</ButtonText>
            )}
          </Button>
        </VStack>
      </VStack>

      <ConfirmationModal
        isOpen={showConfirmationModal}
        title={t("changePasswordScreen.modal.title")}
        message={t("changePasswordScreen.modal.message", {
          email: user?.email || t("welcome.emailOrUsernamePlaceholder"),
        })}
        onConfirm={handleCloseModal}
        onClose={handleCloseModal}
        confirmText={t("changePasswordScreen.modal.confirmText")}
        showCloseButton={false}
      />
    </BaseContainer>
  );
}
