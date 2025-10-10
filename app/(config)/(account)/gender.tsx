import { useState } from "react";
import { TouchableOpacity } from "react-native";
import { router } from "expo-router";
import {
  Text,
  VStack,
  HStack,
  ButtonText,
  useToken,
} from "@/gluestackComponents";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";

import { BaseContainer } from "@/components/ui/BaseContainer";
import HeaderContainer from "@/components/ui/HeaderContainer";
import { Button } from "@/components/ui/Button";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";

import { useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { updateProfile } from "@/connection/auth/UserConnection";
import { toast } from "burnt";
import { useTranslation } from "react-i18next";

const GenderSchema = (t: any) =>
  z.object({
    gender: z.enum(["MALE", "FEMALE"], {
      required_error: t("genderScreen.validation.required"),
    }),
  });

const GenderScreen = () => {
  // 🔹 Resolva aqui todas as cores que o RN precisa como string real
  const [
    background0,     // base para borda "neutra"
    white,           // fundo não selecionado
    blue600,         // destaque masculino (borda/ícone)
    blue100,         // fundo masculino selecionado
    purple600,       // destaque feminino (borda/ícone)
    purple100,       // fundo feminino selecionado
    border200,       // borda neutra
    gray900,         // texto neutro
  ] = useToken("colors", [
    "background0",
    "white",
    "blue600",
    "blue100",
    "purple600",
    "purple100",
    "border200",
    "gray900",
  ]);

  const { t } = useTranslation();
  const { control, handleSubmit, watch } = useForm<
    z.infer<ReturnType<typeof GenderSchema>>
  >({
    resolver: zodResolver(GenderSchema(t)),
  });

  const queryClient = useQueryClient();
  const [isSaving, setIsSaving] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);

  const handleSave = async (data: z.infer<ReturnType<typeof GenderSchema>>) => {
    setIsSaving(true);
    try {
      await updateProfile({ gender: data.gender });
      queryClient.invalidateQueries({ queryKey: ["authenticatedUser"] });
      toast({ title: t("genderScreen.toast.success"), haptic: "success" });
      router.replace("/(profile)/(screens)/categories");
    } catch (e: any) {
      // eslint-disable-next-line no-console
      console.error(e?.response?.data?.message);
      toast({
        title: t("common.error"),
        message: t("genderScreen.toast.error"),
        preset: "error",
        haptic: "error",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const selected = watch("gender");

  return (
    <BaseContainer>
      <HeaderContainer
        title={t("genderScreen.title")}
        onBackPress={() => setModalVisible(true)}
      />

      <ConfirmationModal
        isOpen={modalVisible}
        onClose={() => setModalVisible(false)}
        onConfirm={() => router.back()}
        title={t("genderScreen.leave.title")}
        message={t("genderScreen.leave.message")}
      />

      <VStack flex={1} mt="$6" justifyContent="space-between" alignItems="center">
        <VStack>
          <Text size="sm" textAlign="center">
            {t("genderScreen.subtitle")}
          </Text>

          <Controller
            control={control}
            name="gender"
            render={({ field: { onChange, value } }) => (
              <HStack mt="$4" space="md" width="100%">
                {/* Masculino */}
                <TouchableOpacity
                  onPress={() => onChange("MALE")}
                  activeOpacity={0.8}
                  accessibilityRole="button"
                  accessibilityState={{ selected: value === "MALE" }}
                  style={{
                    flex: 1,
                    borderWidth: 1,
                    borderColor: value === "MALE" ? blue600 : border200 || background0,
                    borderRadius: 12,
                    padding: 24,
                    alignItems: "center",
                    backgroundColor: value === "MALE" ? blue100 : white,
                  }}
                >
                  <Text
                    fontSize={18}
                    color={value === "MALE" ? "$blue600" : "$gray900"}
                    bold={value === "MALE"}
                  >
                    {t("genders.male")}
                  </Text>
                </TouchableOpacity>

                {/* Feminino */}
                <TouchableOpacity
                  onPress={() => onChange("FEMALE")}
                  activeOpacity={0.8}
                  accessibilityRole="button"
                  accessibilityState={{ selected: value === "FEMALE" }}
                  style={{
                    flex: 1,
                    borderWidth: 1,
                    borderColor: value === "FEMALE" ? purple600 : border200 || background0,
                    borderRadius: 12,
                    padding: 24,
                    alignItems: "center",
                    backgroundColor: value === "FEMALE" ? purple100 : white,
                  }}
                >
                  <Text
                    fontSize={18}
                    color={value === "FEMALE" ? "$purple600" : "$gray900"}
                    bold={value === "FEMALE"}
                  >
                    {t("genders.female")}
                  </Text>
                </TouchableOpacity>
              </HStack>
            )}
          />
        </VStack>

        <Button
          size="xl"
          mb="$4"
          variant="solid"
          action="primary"
          isDisabled={!selected || isSaving}
          onPress={() => handleSubmit(handleSave)()}
        >
          <ButtonText textAlign="center">
            {isSaving ? t("common.saving") : t("common.save")}
          </ButtonText>
        </Button>
      </VStack>
    </BaseContainer>
  );
};

export default GenderScreen;
