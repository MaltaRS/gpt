import React, { useState, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Alert, StyleSheet } from "react-native";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "burnt";
import { useRouter } from "expo-router";
import MaskInput from "react-native-mask-input";
import { ConfigItem } from "@/components/tabs/config/ConfigItem";

import {
  VStack,
  Pressable,
  FormControl,
  FormControlLabel,
  HStack,
  Text,
  Input as GluestackInput,
  InputField,
  Divider,
} from "@/gluestackComponents";
import { Label, Paragraph, Title, Description } from "@/components/typography";
import { BaseContainer } from "@/components/ui/BaseContainer";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { useAuth } from "@/Context/AuthProvider";
import { updateProfile } from "@/connection/auth/UserConnection";
import { CheckCircle } from "lucide-react-native";

// (opcionais caso use depois)
import MaleIcon from "@/assets/icons/male.svg";
import FemaleIcon from "@/assets/icons/female.svg";
import TransMaleIcon from "@/assets/icons/trans_male.svg";
import TransFemaleIcon from "@/assets/icons/trans_female.svg";
import NonBinaryIcon from "@/assets/icons/non_binary.svg";
import HeIcon from "@/assets/icons/he.svg";
import SheIcon from "@/assets/icons/she.svg";

const GENDER_ICONS = {
  MALE: MaleIcon,
  FEMALE: FemaleIcon,
  TRANS_MALE: TransMaleIcon,
  TRANS_FEMALE: TransFemaleIcon,
  NON_BINARY: NonBinaryIcon,
};
const PRONOUN_ICONS = { HE: HeIcon, SHE: SheIcon };

type ProfileFormData = {
  document?: string;
  birthDate?: string;
  gender?: string;
  pronoun?: string;
};

const normalizeBirthDate = (raw?: string) => {
  if (!raw) return "";
  // Se já vier em dd/MM/yyyy
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(raw)) return raw;
  // Tenta converter ISO
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return "";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};

const UserProfileForm = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const scrollViewRef = useRef<ScrollView>(null);

  const profileSchema = useMemo(
    () =>
      z.object({
        cpf: z
          .string()
          .optional()
          .or(z.literal(""))
          .refine((v) => v === "" || v.length === 14, {
            message: t("personalData.validation.cpfInvalid"),
          }),
        // birthDate não editável — validamos apenas formato se existir
        birthDate: z.string().optional().or(z.literal("")),
        gender: z.string().optional(),
        pronoun: z.string().optional(),
      }),
    [t]
  );

  const defaultBirth =
    normalizeBirthDate(user?.dateOfBirth || (user as any)?.birthDate);

  const {
    control,
    handleSubmit,
    formState: { errors, isDirty },
    watch,
    setValue,
    trigger,
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      document: user?.document || "",
      birthDate: defaultBirth || "",
      gender: user?.gender || undefined,
      pronoun: user?.pronoun || undefined,
    },
  });

  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [isBackModalOpen, setIsBackModalOpen] = useState(false);

  const genderValue = watch("gender");
  const genderLabel = useMemo(() => {
    switch (genderValue || user?.gender) {
      case "MALE":
        return t("genders.male");
      case "FEMALE":
        return t("genders.female");
      case "TRANS_MALE":
        return t("genders.transMale");
      case "TRANS_FEMALE":
        return t("genders.transFemale");
      case "NON_BINARY":
        return t("genders.nonBinary");
      default:
        return "";
    }
  }, [genderValue, user?.gender, t]);

  const { mutate: updatePersonalData, isPending: isUpdatingProfile } =
    useMutation({
      mutationFn: updateProfile,
      onSuccess: () => {
        toast({
          title: t("personalData.successTitle"),
          preset: "done",
          message: t("personalData.alerts.success"),
        });
        queryClient.invalidateQueries({ queryKey: ["authenticatedUser"] });
        router.back();
      },
      onError: (error: any) => {
        const errorMessage = error?.response?.data?.message || "Unknown error";
        Alert.alert(
          t("personalData.errorTitle") || "Erro",
          `${t("personalData.alerts.error")} ${errorMessage}`
        );
      },
    });

  const handleSave = (data: ProfileFormData) => {
    updatePersonalData({
      cpf: data.cpf || undefined,

    });
  };

  const handleBack = () => {
    if (isDirty) {
      setIsBackModalOpen(true);
    } else {
      router.back();
    }
  };

  const EditProfileHeader = ({
    onSave,
    onBack,
    isLoading,
    t,
  }: {
    onSave: () => void;
    onBack: () => void;
    isLoading: boolean;
    t: (key: string) => string;
  }) => (
    <HStack justifyContent="space-between" alignItems="center" mb="$6">
      <Pressable onPress={onBack}>
        <Paragraph color="$primaryDefault">{t("editProfile.back")}</Paragraph>
      </Pressable>
      <Title flex={1} textAlign="center" size="md">
        {t("personalData.title")}
      </Title>
      <Pressable onPress={onSave} disabled={isLoading}>
        <Paragraph color={isLoading ? "$gray400" : "$primaryDefault"}>
          {t("editProfile.save")}
        </Paragraph>
      </Pressable>
    </HStack>
  );

  return (
    <BaseContainer>
      <EditProfileHeader
        onSave={async () => {
          if (await trigger()) setIsSaveModalOpen(true);
        }}
        onBack={handleBack}
        isLoading={isUpdatingProfile}
        t={t}
      />

      <ScrollView
        ref={scrollViewRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      > 
        <VStack gap="$4">
          <Title>{t("editProfile.documentData")}</Title>
          <Description mt="-$2">{t("editProfile.documentDataDescription")}</Description>
          <FormControl isInvalid={!!errors.cpf}>
            <FormControlLabel>
              <Label>{t("personalData.form.cpf")}</Label>
            </FormControlLabel>
            <Controller
              control={control}
              name="cpf"
              render={({ field: { onChange, value } }) => (
                <GluestackInput>
                  <MaskInput
                    style={styles.maskInput}
                    value={value}
                    onChangeText={(masked) => onChange(masked)}
                    mask={[
                      /\d/,
                      /\d/,
                      /\d/,
                      ".",
                      /\d/,
                      /\d/,
                      /\d/,
                      ".",
                      /\d/,
                      /\d/,
                      /\d/,
                      "-",
                      /\d/,
                      /\d/,
                    ]}
                    placeholder="000.000.000-00"
                    keyboardType="numeric"
                  />
                </GluestackInput>
              )}
            />
            {errors.cpf && (
              <Text color="$negative" fontSize="$sm" mt="$1">
                {errors.cpf.message as string}
              </Text>
            )}
          </FormControl>

          {/* Nome (somente leitura) */}
          <FormControl>
            <FormControlLabel>
              <Label>{t("personalData.form.fullName")}</Label>
            </FormControlLabel>
            <GluestackInput isDisabled>
              <InputField value={user?.name || ""} />
            </GluestackInput>
          </FormControl>

          {/* Data de nascimento — somente exibição (valor do servidor) */}
          <FormControl>
            <FormControlLabel>
              <Label>{t("stepBirthAndGender.birthDateTitle")}</Label>
            </FormControlLabel>
            <GluestackInput isDisabled>
              <InputField
                value={normalizeBirthDate(
                  user?.dateOfBirth || (user as any)?.birthDate
                )}
                placeholder="dd/mm/aaaa"
                editable={false}
              />
            </GluestackInput>
          </FormControl>

          {/* Gênero (somente leitura) */}
          <FormControl>
            <FormControlLabel>
              <Label>{t("stepBirthAndGender.genderTitle")}</Label>
            </FormControlLabel>
            <GluestackInput isDisabled>
              <InputField value={genderLabel} />
            </GluestackInput>
          </FormControl>

          <Divider mt="$2" />
          <Title>{t("editProfile.verifyAccount")}</Title>
          <ConfigItem
            title={t("editProfile.sections.verifyAccount")}
            color="#FF3B30"
            textColor="#FF3B30"
            icon={CheckCircle}
            onPress={() => {
              toast({
                title: t("editProfile.comingSoon.title"),
                preset: "done",
                duration: 3000,
                message: t("editProfile.comingSoon.message"),
              });
            }}
          />
        </VStack>
      </ScrollView>

      <ConfirmationModal
        isOpen={isSaveModalOpen}
        onClose={() => setIsSaveModalOpen(false)}
        onConfirm={() => {
          handleSubmit(handleSave)();
          setIsSaveModalOpen(false);
        }}
        title={t("personalData.modals.saveTitle")}
        message={t("personalData.modals.saveMessage")}
      />

      <ConfirmationModal
        isOpen={isBackModalOpen}
        onClose={() => setIsBackModalOpen(false)}
        onConfirm={() => {
          router.back();
          setIsBackModalOpen(false);
        }}
        title={t("personalData.modals.discardTitle")}
        message={t("personalData.modals.discardMessage")}
        invert
      />
    </BaseContainer>
  );
};

const styles = StyleSheet.create({
  maskInput: {
    fontSize: 16,
    color: "#111827",
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
});

export default UserProfileForm;
