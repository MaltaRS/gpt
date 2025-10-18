import React, { useEffect, useMemo, useState } from "react";
import { Alert } from "react-native";
import { useTranslation } from "react-i18next";
import {
  Icon,
  Actionsheet,
  ActionsheetBackdrop,
  ActionsheetContent,
  ActionsheetDragIndicator,
  ActionsheetDragIndicatorWrapper,
  VStack,
  HStack,
  Pressable,
  Divider,
  Text,
  ButtonIcon,
  ButtonText,
  Spinner,
  Box,
  Textarea,
  TextareaInput,
  useToken,
} from "@/gluestackComponents";
import { Button } from "@/components/ui/Button";
import Octicons from "@expo/vector-icons/Octicons";
import { IconBox } from "@/components/ui";
import {
  complaintsService,
  ComplaintReason,
} from "@/connection/complaints/ComplaintsService";
import { Description, Paragraph, Title, Tag, ConfigTitle } from "@/components/typography";
import { HeaderModal } from "@/components/ui/HeaderModal";

/** Ordem fallback quando a API não mandar id */
const REASON_ORDER_BY_CODE: Record<string, number> = {
  spam: 1,
  harassment: 2,
  inappropriate_content: 3,
  fake_profile: 4,
  scam: 5,
  other: 99,
};

type ReportUserProps = {
  reportedId: string;
  reportedName: string;
  isOpen: boolean;
  onClose: () => void;
  onReport?: (reason: string, description: string) => void;
};

/* ====================== */
/*  INPUT MEMOIZADO       */
/* ====================== */
const ReportTextarea = React.memo(function ReportTextarea({
  value,
  onChange,
  placeholder,
  maxLength = 400,
  autoFocus = true,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  maxLength?: number;
  autoFocus?: boolean;
}) {
  const textPrimary = useToken("colors", "textPrimary");
  const placeholderColor = useToken("colors", "textSecondary");

  // estado local para digitação fluida
  const [local, setLocal] = useState(value ?? "");

  // sincroniza quando o pai muda (ex.: reset)
  useEffect(() => {
    setLocal(value ?? "");
  }, [value]);

  // debounce para não re-renderizar o pai a cada tecla
  useEffect(() => {
    const id = setTimeout(() => {
      if (local !== value) onChange(local);
    }, 120);
    return () => clearTimeout(id);
  }, [local, value, onChange]);

  return (
    <Textarea
      size="md"
      w="100%"
      minH={100}
      bg="$background100"
      borderRadius={10}
      borderWidth={0}
      py={2}
      px={3}
      mb={3}
    >
      <TextareaInput
        value={local}
        onChangeText={setLocal}
        placeholder={placeholder}
        placeholderTextColor={placeholderColor}
        role="textbox"
        style={{ color: textPrimary, fontSize: 16, backgroundColor: "transparent", textAlignVertical: "top" } as any}
        maxLength={maxLength}
        autoFocus={autoFocus}
        multiline
        underlineColorAndroid="transparent"
      />
    </Textarea>
  );
});

export const ReportUser = ({
  reportedId,
  reportedName,
  isOpen,
  onClose,
  onReport,
}: ReportUserProps) => {
  const { t } = useTranslation();
  const primaryDefault = useToken("colors", "primaryDefault");
  const iconColor = useToken("colors", "iconColor");
  const background0 = useToken("colors", "background0");
  const background100 = useToken("colors", "background100");
  const textPrimary = useToken("colors", "textPrimary");
  const textSecondary = useToken("colors", "textSecondary");
  const black = useToken("colors", "black");

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [availableReasons, setAvailableReasons] = useState<ComplaintReason[]>([]);
  const [loadingReasons, setLoadingReasons] = useState<boolean>(false);
  const [selectedReason, setSelectedReason] = useState<ComplaintReason | null>(null);
  const [description, setDescription] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    setStep(1);
    setSelectedReason(null);
    setDescription("");
    setIsSubmitting(false);

    (async () => {
      try {
        setLoadingReasons(true);
        const reasons = await complaintsService.getReasons();

        const getSortKey = (r: ComplaintReason) => {
          const maybeId: any = (r as any)?.id;
          const numericId =
            typeof maybeId === "number"
              ? maybeId
              : typeof maybeId === "string" && !isNaN(Number(maybeId))
              ? Number(maybeId)
              : undefined;

          if (typeof numericId === "number") return numericId;
          return REASON_ORDER_BY_CODE[r.code] ?? 9999;
        };

        const sorted = [...reasons].sort((a, b) => getSortKey(a) - getSortKey(b));
        setAvailableReasons(sorted);
      } catch (err: any) {
        console.error("Erro ao carregar motivos de denúncia:", err);
        Alert.alert(t("error.title"), t("reports.errorLoadingReasons"));
      } finally {
        setLoadingReasons(false);
      }
    })();
  }, [isOpen]);

  const handleClose = () => {
    onClose();
    setTimeout(() => {
      setStep(1);
      setSelectedReason(null);
      setDescription("");
      setIsSubmitting(false);
    }, 250);
  };

  const handleSelectReason = (reason: ComplaintReason) => {
    setSelectedReason(reason);
    setStep(2);
  };

  const handleSubmitReport = async () => {
    if (!selectedReason || description.trim().length === 0) {
      Alert.alert(t("reports.validationErrorTitle"), t("reports.validationErrorMessage"));
      return;
    }

    const targetId = Number(reportedId);
    if (!Number.isFinite(targetId)) {
      Alert.alert(t("error.title"), t("reports.invalidTarget"));
      return;
    }

    setIsSubmitting(true);
    try {
      await complaintsService.createComplaint({
        targetId,
        reason: selectedReason.code,
        description: description.trim(),
      });

      onReport?.(selectedReason.code, description.trim());

      setStep(3);
    } catch (err: any) {
      console.error("Erro ao enviar denúncia:", err);
      Alert.alert(t("error.title"), err?.message ?? t("reports.sendError"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoBack = () => {
    setStep(1);
    setSelectedReason(null);
    setDescription("");
  };

  const getIconForReason = (key: string) => {
    switch (key) {
      case "spam":
        return "mail";
      case "harassment":
        return "alert";
      case "inappropriate_content":
        return "eye-closed";
      case "fake_profile":
        return "person";
      case "scam":
        return "shield-x";
      case "other":
        return "question";
      default:
        return "alert";
    }
  };

  // memoiza o style do content para não recriar objeto a cada render
  const contentStyle = useMemo(
    () => ({
      minHeight: step === 3 ? 400 : 380,
      borderTopWidth: 0,
      shadowColor: black,
      shadowOpacity: 0.03,
      elevation: 5,
    }),
    [step, black]
  );

  return (
    <Actionsheet isOpen={isOpen} onClose={handleClose} zIndex={999}>
      <ActionsheetBackdrop />
      <ActionsheetContent backgroundColor="$background0" style={contentStyle}>
        <HeaderModal
          title={step === 1 ? t("reports.title") : step === 2 ? t("reports.details") : t("reports.success")}
          leftIcon={step === 2 ? ("arrow-left" as const) : undefined}
          onLeftPress={step === 2 ? handleGoBack : undefined}
          rightIcon={step !== 3 ? ("x" as const) : undefined}
          onRightPress={step !== 3 ? handleClose : undefined}
        />

        {step === 1 && (
          <VStack w="100%" px={0} backgroundColor="$background0">
            <VStack gap="$2" px="$1" pt="$2" pb="$2">
              <VStack mb="$2">
                <Title>{t("reports.reasonTitle", { reportedName })}</Title>
                <Description size="md">{t("reports.reasonSubtitle")}</Description>
              </VStack>
            </VStack>

            {loadingReasons ? (
              <VStack alignItems="center" justifyContent="center" py="$6" backgroundColor="$background0">
                <Spinner size="large" color={primaryDefault} />
                <Text mt="$3" color="$textSecondary">
                  {t("reports.loadingReasons")}
                </Text>
              </VStack>
            ) : (
              availableReasons.map((option) => (
                <Box key={option.code}>
                  <Pressable
                    onPress={() => handleSelectReason(option)}
                    bg="$background0"
                    w="100%"
                    py={16}
                    px={8}
                    alignItems="center"
                    borderRadius={0}
                    flexDirection="row"
                    justifyContent="space-between"
                    style={({ pressed }) => ({
                      backgroundColor: pressed ? background100 : background0,
                    })}
                  >
                    <HStack alignItems="center" flex={1} gap="$4">
                      <IconBox>
                        <Icon as={Octicons} name={getIconForReason(option.code) as any} />
                      </IconBox>

                      <VStack flex={1}>
                        <ConfigTitle>{option.name}</ConfigTitle>
                        <Description size="sm">{option.description}</Description>
                      </VStack>
                    </HStack>
                    <Octicons name="chevron-right" size={18} color={iconColor} />
                  </Pressable>
                </Box>
              ))
            )}
          </VStack>
        )}

        {step === 2 && selectedReason && (
          <VStack w="100%" px="$1" pt="$2" pb="$2" gap="$4" backgroundColor="$background0">
            <HStack alignItems="center" gap="$3" mt="$4">
              <IconBox>
                <Icon as={Octicons} name={getIconForReason(selectedReason.code) as any} />
              </IconBox>

              <VStack flex={1}>
                <ConfigTitle>{selectedReason.name}</ConfigTitle>
                <Description size="sm">{selectedReason.description}</Description>
              </VStack>
            </HStack>

            <Description size="md" color="$textSecondary" mb={3}>
              {t("reports.description")}
            </Description>

            {/* AQUI trocamos o TextareaInput controlado pelo componente memoizado */}
            <ReportTextarea
              value={description}
              onChange={setDescription}
              placeholder={t("reports.placeholder")}
              maxLength={400}
            />

            <Tag textAlign="right" mt={-2} mb={2}>
              {description.length}/400
            </Tag>

            <Button
              mt={1}
              py={3}
              px={2}
              bgColor={description.trim().length > 0 ? "$primaryDefault" : "$darkBlue100"}
              onPress={handleSubmitReport}
              isDisabled={isSubmitting || description.trim().length === 0}
              w="100%"
            >
              {isSubmitting ? (
                <ButtonIcon>
                  <Spinner color="$white" />
                </ButtonIcon>
              ) : (
                <ButtonText>{t("reports.send")}</ButtonText>
              )}
            </Button>
          </VStack>
        )}

        {step === 3 && (
          <VStack
            w="100%"
            backgroundColor="$background0"
            h={280}
            alignItems="center"
            justifyContent="center"
            px={6}
            py={8}
            gap="$4"
          >
            <Box
              bg="#00a8ff25"
              borderRadius={40}
              alignItems="center"
              justifyContent="center"
              mb={4}
              w={70}
              h={70}
            >
              <Octicons name="check-circle" size={48} color={primaryDefault} />
            </Box>
            <Text fontSize={19} fontWeight="bold" color="$background0" mb={1} textAlign="center">
              {t("reports.thanksTitle")}
            </Text>
            <Text fontSize="$sm" color="$textSecondary" mb={3} textAlign="center" lineHeight={20}>
              {t("reports.thanksMessage")}
            </Text>
            <Button mt={1} py={3} px={2} bgColor={primaryDefault} onPress={handleClose} w="100%">
              <ButtonText>{t("reports.close")}</ButtonText>
            </Button>
          </VStack>
        )}
      </ActionsheetContent>
    </Actionsheet>
  );
};
