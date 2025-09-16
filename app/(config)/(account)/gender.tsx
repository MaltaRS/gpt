import { useState } from "react";
import { TouchableOpacity } from "react-native";

import { router } from "expo-router";

import { Text, VStack, HStack, ButtonText } from "@/gluestackComponents";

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
  const { t } = useTranslation();
  const { control, handleSubmit, watch } = useForm<z.infer<ReturnType<typeof GenderSchema>>>({
    resolver: zodResolver(GenderSchema(t)),
  });

  const queryClient = useQueryClient();
  const [isSaving, setIsSaving] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);

  const handleSave = async (data: z.infer<ReturnType<typeof GenderSchema>>) => {
    setIsSaving(true);
    try {
      await updateProfile({
        gender: data.gender, // "MALE" | "FEMALE"
      });
      queryClient.invalidateQueries({ queryKey: ["authenticatedUser"] });
      toast({ title: t("genderScreen.toast.success"), haptic: "success" });
      router.replace("/(profile)/(screens)/categories");
    } catch (e: any) {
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
                <TouchableOpacity
                  onPress={() => onChange("MALE")}
                  style={{
                    flex: 1,
                    borderWidth: 1,
                    borderColor: value === "MALE" ? "#007AFF" : "#ccc",
                    borderRadius: 12,
                    padding: 24,
                    alignItems: "center",
                    backgroundColor: value === "MALE" ? "#E3F0FF" : "#fff",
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

                <TouchableOpacity
                  onPress={() => onChange("FEMALE")}
                  style={{
                    flex: 1,
                    borderWidth: 1,
                    borderColor: value === "FEMALE" ? "#E040FB" : "#ccc",
                    borderRadius: 12,
                    padding: 24,
                    alignItems: "center",
                    backgroundColor: value === "FEMALE" ? "#F8E1FF" : "#fff",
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
