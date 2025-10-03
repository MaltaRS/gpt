import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Alert, StyleSheet } from "react-native";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "burnt";
import { useRouter } from "expo-router";
import MaskInput from "react-native-mask-input";
import { ConfigItem } from "@/components/tabs/config/ConfigItem";
import { Notice } from "@/components/ui/Notice";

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

// >>>>>>>>>>> Helpers <<<<<<<<<<<
type ProfileFormData = {
  cpf?: string;
  birthDate?: string;
  gender?: string;
  pronoun?: string;
};

const onlyDigits = (s = "") => s.replace(/\D/g, "");
const formatCPF = (s?: string) => {
  const d = onlyDigits(s || "");
  if (d.length !== 11) return s || "";
  return `${d.slice(0,3)}.${d.slice(3,6)}.${d.slice(6,9)}-${d.slice(9)}`;
};

const isValidCPF = (value?: string) => {
  const c = onlyDigits(value || "");
  if (c.length === 0) return true;
  if (c.length !== 11 || /^(\d)\1{10}$/.test(c)) return false;
  let sum = 0, rest: number;
  for (let i = 1; i <= 9; i++) sum += parseInt(c.substring(i - 1, i)) * (11 - i);
  rest = (sum * 10) % 11; if (rest >= 10) rest = 0;
  if (rest !== parseInt(c.substring(9, 10))) return false;
  sum = 0;
  for (let i = 1; i <= 10; i++) sum += parseInt(c.substring(i - 1, i)) * (12 - i);
  rest = (sum * 10) % 11; if (rest >= 10) rest = 0;
  return rest === parseInt(c.substring(10, 11));
};

const normalizeBirthDate = (raw?: string) => {
  if (!raw) return "";
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(raw)) return raw; // dd/MM/yyyy
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return "";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};

// >>>>>>>>>> FAKE/EXEMPLO de fetch do usuário autenticado <<<<<<<<<<
async function fetchAuthenticatedUser(): Promise<any> {
  const res = await fetch("/api/me", { credentials: "include" });
  if (!res.ok) throw new Error("Falha ao carregar usuário");
  return res.json();
}

const UserProfileForm = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: me } = useQuery({
    queryKey: ["authenticatedUser"],
    queryFn: fetchAuthenticatedUser,
    staleTime: 60_000,
  });

  const profileSchema = useMemo(
    () =>
      z.object({
        cpf: z
          .string()
          .optional()
          .transform((v) => v ?? "")
          .refine((v) => (v === "" ? true : onlyDigits(v).length === 11), {
            message: t("personalData.validation.cpfInvalid"),
          })
          .refine((v) => isValidCPF(v), {
            message: t("personalData.validation.cpfInvalid"),
          }),
        birthDate: z.string().optional().or(z.literal("")),
        gender: z.string().optional(),
        pronoun: z.string().optional(),
      }),
    [t]
  );

  const backendCpf = (me?.document ?? me?.cpf ?? user?.document ?? (user as any)?.cpf) || "";
  const backendBirth = normalizeBirthDate(
    me?.dateOfBirth ?? me?.birthDate ?? (user as any)?.dateOfBirth ?? (user as any)?.birthDate
  );
  const backendGender = me?.gender ?? (user as any)?.gender;
  const backendPronoun = me?.pronoun ?? (user as any)?.pronoun;

  const {
    control,
    handleSubmit,
    formState: { errors, isDirty },
    setValue,
    trigger,
    clearErrors,
    reset,
    getValues,
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      cpf: formatCPF(backendCpf),
      birthDate: backendBirth || "",
      gender: backendGender || undefined,
      pronoun: backendPronoun || undefined,
    },
    mode: "onSubmit",
    reValidateMode: "onSubmit",
  });

  const [cpfLocal, setCpfLocal] = useState<string>(formatCPF(backendCpf));

  useEffect(() => {
    const nextCpf = formatCPF(backendCpf);
    setCpfLocal(nextCpf);
    setValue("cpf", nextCpf, { shouldDirty: false, shouldValidate: false });
    clearErrors("cpf");
  }, [backendCpf, setValue, clearErrors]);

  const CPF_MASK = useMemo(
    () => [/\d/, /\d/, /\d/, ".", /\d/, /\d/, /\d/, ".", /\d/, /\d/, /\d/, "-", /\d/, /\d/],
    []
  );

  const cpfDigitsLen = onlyDigits(cpfLocal).length;
  const isCpfValidNow = cpfDigitsLen === 11 && isValidCPF(cpfLocal);
  const shouldShowCpfError = !!errors.cpf && cpfDigitsLen === 11;

  // >>> MUTAÇÃO: permanece na mesma tela após sucesso (sem router.back())
  const { mutate: updatePersonalData, isPending: isUpdatingProfile } = useMutation({
    mutationFn: updateProfile,
    onSuccess: () => {
      toast({
        title: t("personalData.successTitle"),
        preset: "done",
        message: t("personalData.alerts.success"),
      });
      queryClient.invalidateQueries({ queryKey: ["authenticatedUser"] });
      // Zera dirty mantendo os valores atuais no form
      reset(getValues());
      // Nada de navegação aqui — permanece na tela
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || "Unknown error";
      Alert.alert(
        t("personalData.errorTitle") || "Erro",
        `${t("personalData.alerts.error")} ${errorMessage}`
      );
    },
  });

  const commitCpfOnBlur = useCallback(async () => {
    const masked =
      /\d{3}\.\d{3}\.\d{3}-\d{2}/.test(cpfLocal) ? cpfLocal : formatCPF(cpfLocal);
    setCpfLocal(masked);
    setValue("cpf", masked, { shouldDirty: true, shouldValidate: false });
    if (onlyDigits(masked).length === 11) await trigger("cpf");
  }, [cpfLocal, setValue, trigger]);

  const handleSave = useCallback(
    (data: ProfileFormData) => {
      const masked =
        /\d{3}\.\d{3}\.\d{3}-\d{2}/.test(data.cpf || "")
          ? (data.cpf as string)
          : formatCPF(data.cpf);
      updatePersonalData({ document: masked || undefined });
    },
    [updatePersonalData]
  );

  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [isBackModalOpen, setIsBackModalOpen] = useState(false);

  const handleBack = () => {
    if (isDirty) setIsBackModalOpen(true);
    else router.back();
  };

  return (
    <BaseContainer>
      {/* Header */}
      <HStack justifyContent="space-between" alignItems="center" mb="$6">
        <Pressable onPress={handleBack}>
          <Paragraph color="$primaryDefault">{t("editProfile.back")}</Paragraph>
        </Pressable>
        <Title flex={1} textAlign="center" size="md">
          {t("personalData.title")}
        </Title>
        <Pressable onPress={() => setIsSaveModalOpen(true)} disabled={isUpdatingProfile}>
          <Paragraph color={isUpdatingProfile ? "$gray400" : "$primaryDefault"}>
            {t("editProfile.save")}
          </Paragraph>
        </Pressable>
      </HStack>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        <VStack gap="$4">
          <Title>{t("editProfile.documentData")}</Title>
          <Description >
            {t("editProfile.documentDataDescription")}
          </Description>

          {/* CPF */}
          <FormControl isInvalid={shouldShowCpfError}>
            <FormControlLabel>
              <Label>{t("personalData.form.cpf")}</Label>
            </FormControlLabel>

            <Controller
              control={control}
              name="cpf"
              render={() => (
                <GluestackInput mt="$2">
                  <MaskInput  
                    style={styles.maskInput}
                    value={cpfLocal}
                    onChangeText={(masked) => {
                      setCpfLocal(masked);
                      if (onlyDigits(masked).length < 11) clearErrors("cpf");
                    }}
                    onEndEditing={commitCpfOnBlur}
                    mask={CPF_MASK}
                    placeholder="000.000.000-00"
                    keyboardType="number-pad"
                  />
                </GluestackInput>
              )}
            />

            {shouldShowCpfError && (
              <Text color="$negative" fontSize="$sm" >
                {errors.cpf?.message as string}
              </Text>
            )}

            {isCpfValidNow && !errors.cpf && (
              <HStack mt="$1" alignItems="center" space="xs">
                <CheckCircle size={16} color="#16A34A" />
                <Text fontSize="$sm" style={{ color: "#16A34A" }}>
                  {t("validations.cpfValid") || "CPF válido"}
                </Text>
              </HStack>
            )}
          </FormControl>

          {/* Read-only exemplos */}
          <FormControl>
            <FormControlLabel>
              <Label>{t("personalData.form.fullName")}</Label>
            </FormControlLabel>
            <GluestackInput isDisabled mt="$2">
              <InputField value={(me?.name ?? (user as any)?.name) || ""} />
            </GluestackInput>
          </FormControl>

          <FormControl>
            <FormControlLabel>
              <Label>{t("stepBirthAndGender.birthDateTitle")}</Label>
            </FormControlLabel>
            <GluestackInput isDisabled  mt="$2">
              <InputField
                value={backendBirth || ""}
                placeholder="dd/mm/aaaa"
                editable={false}
              />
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
           <Notice mt="$4"
              title={t("editProfile.notice.title")}
              iconName="shield-checkmark-sharp" 
              description={t("editProfile.notice.description")}
              />
        </VStack>
      </ScrollView>

      {/* Modal salvar */}
      <ConfirmationModal
        isOpen={isSaveModalOpen}
        onClose={() => setIsSaveModalOpen(false)}
        onConfirm={() => {
          commitCpfOnBlur().then(() => {
            handleSubmit(handleSave)();
            setIsSaveModalOpen(false);
          });
        }}
        title={t("personalData.modals.saveTitle")}
        message={t("personalData.modals.saveMessage")}
      />

      {/* Modal voltar */}
      <ConfirmationModal
        isOpen={isBackModalOpen}
        onClose={() => setIsBackModalOpen(false)}
        onConfirm={() => {
          setIsBackModalOpen(false);
          router.back();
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
