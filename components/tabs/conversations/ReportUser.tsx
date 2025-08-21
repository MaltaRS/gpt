import React, { useEffect, useState } from "react";
import { Alert } from "react-native";
import { useTranslation } from "react-i18next";
import {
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
} from "@/gluestackComponents";
import { Button } from "@/components/ui/Button";
import { Colors } from "@/constants/Colors";
import Octicons from "@expo/vector-icons/Octicons";
import {
  complaintsService,
  ComplaintReason, // { code, name, description, (id?) }
} from "@/connection/complaints/ComplaintsService";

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
  reportedId: string; // id do usuário a ser denunciado (string; converteremos p/ number)
  reportedName: string;
  isOpen: boolean;
  onClose: () => void;
  /** Opcional: será chamado após sucesso, para o pai reagir se quiser */
  onReport?: (reason: string, description: string) => void;
};

export const ReportUser = ({
  reportedId,
  reportedName,
  isOpen,
  onClose,
  onReport,
}: ReportUserProps) => {
  const { t } = useTranslation();

  // steps: 1 = selecionar motivo, 2 = detalhes, 3 = sucesso
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [availableReasons, setAvailableReasons] = useState<ComplaintReason[]>([]);
  const [loadingReasons, setLoadingReasons] = useState<boolean>(false);
  const [selectedReason, setSelectedReason] = useState<ComplaintReason | null>(null);
  const [description, setDescription] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    // reset a cada abertura
    setStep(1);
    setSelectedReason(null);
    setDescription("");
    setIsSubmitting(false);

    // carrega motivos do backend
    (async () => {
      try {
        setLoadingReasons(true);
        const reasons = await complaintsService.getReasons();

        // chave de ordenação: usa id numérico se existir; senão usa ordem por code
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
        Alert.alert(
          t("error.title"),
          t(
            "report.errorLoadingReasons",
            "Erro ao carregar motivos de denúncia. Tente novamente."
          )
        );
      } finally {
        setLoadingReasons(false);
      }
    })();
  }, [isOpen]);

  const handleClose = () => {
    onClose();
    // opcional: limpar estado depois de fechar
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
      Alert.alert(
        t("report.validationErrorTitle", "Erro de Validação"),
        t(
          "report.validationErrorMessage",
          "Por favor, selecione um motivo e preencha a descrição."
        )
      );
      return;
    }

    const targetId = Number(reportedId);
    if (!Number.isFinite(targetId)) {
      Alert.alert(t("error.title"), t("report.invalidTarget", "Usuário inválido para denúncia."));
      return;
    }

    setIsSubmitting(true);
    try {
      await complaintsService.createComplaint({
        targetId,
        reason: selectedReason.code, // usa o code vindo da API
        description: description.trim(),
      });

      // notifica o pai (opcional, compat c/ implementações antigas)
      onReport?.(selectedReason.code, description.trim());

      setStep(3); // sucesso
    } catch (err: any) {
      console.error("Erro ao enviar denúncia:", err);
      Alert.alert(
        t("error.title"),
        err?.message ?? t("report.sendError", "Erro ao enviar denúncia. Tente novamente.")
      );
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

  return (
    <Actionsheet isOpen={isOpen} onClose={handleClose} zIndex={999}>
      <ActionsheetBackdrop backgroundColor="#0006" />
      <ActionsheetContent
        bgColor="#FFF"
        borderTopLeftRadius={18}
        borderTopRightRadius={18}
        px={0}
        pt={0}
        style={{
          minHeight: step === 3 ? 400 : 380,
          borderTopWidth: 0,
          shadowColor: "#000",
          shadowOpacity: 0.03,
          elevation: 5,
        }}
      >
        <ActionsheetDragIndicatorWrapper>
          <ActionsheetDragIndicator bgColor="#E5E5E5" />
        </ActionsheetDragIndicatorWrapper>

        {/* Header */}
        <HStack w="100%" justifyContent="space-between" alignItems="center" px={12} mt="$1">
          {step === 2 ? (
            <Pressable
              onPress={handleGoBack}
              hitSlop={12}
              py={0}
              px={0}
              borderRadius={99}
              overflow="hidden"
              bg="$gray100"
              alignItems="center"
              justifyContent="center"
              w={36}
              h={36}
            >
              <Octicons name="arrow-left" size={20} color="#222" />
            </Pressable>
          ) : (
            <Box w={36} />
          )}

          <Text
            fontSize="$md"
            fontFamily="$Inter_600SemiBold"
            color="$gray800"
            textAlign="center"
            flex={1}
          >
            {step === 1
              ? t("report.title", "Denunciar")
              : step === 2
              ? t("report.details", "Detalhes da denúncia")
              : t("report.success", "Denúncia enviada")}
          </Text>

          {step === 3 ? (
            <Box w={36} />
          ) : (
            <Pressable
              onPress={handleClose}
              hitSlop={12}
              py={0}
              px={0}
              borderRadius={99}
              overflow="hidden"
              bg="$gray100"
              alignItems="center"
              justifyContent="center"
              w={36}
              h={36}
            >
              <Octicons name="x" size={22} color="#222" />
            </Pressable>
          )}
        </HStack>

        {/* STEP 1: escolher motivo */}
        {step === 1 && (
          <VStack w="100%" px={0}>
            <VStack gap="$4" px="$4" pt="$2" pb="$2">
              <Text fontSize="$lg" fontFamily="Inter_600SemiBold" color="$gray800">
                {t("report.reasonTitle", `Por que você está denunciando ${reportedName}?`)}
              </Text>
              <Text fontSize="$sm" color="$gray600" fontFamily="Inter_400Regular">
                {t(
                  "report.reasonSubtitle",
                  "Sua denúncia é muito importante para manter nosso app seguro e agradável de usar. Ela é totalmente anônima."
                )}
              </Text>
            </VStack>

            {loadingReasons ? (
              <VStack alignItems="center" justifyContent="center" py="$8">
                <Spinner size="large" color={Colors.primaryDefault} />
                <Text mt="$3" color="$gray500">
                  {t("report.loadingReasons", "Carregando motivos...")}
                </Text>
              </VStack>
            ) : (
              availableReasons.map((option, i) => (
                <Box key={option.code}>
                  <Pressable
                    onPress={() => handleSelectReason(option)}
                    bg="#FFF"
                    w="100%"
                    py={16}
                    px={18}
                    alignItems="flex-start"
                    borderRadius={0}
                    flexDirection="row"
                    justifyContent="space-between"
                    style={({ pressed }) => ({
                      backgroundColor: pressed ? "#F8F9FA" : "#FFF",
                    })}
                  >
                    <HStack alignItems="center" flex={1} gap="$3">
                      <Box
                        bg="$red50"
                        borderRadius={20}
                        alignItems="center"
                        justifyContent="center"
                        w={40}
                        h={40}
                      >
                        <Octicons
                          name={getIconForReason(option.code) as any}
                          size={20}
                          color="#DC2626"
                        />
                      </Box>
                      <VStack flex={1}>
                        <Text
                          fontSize="$md"
                          color="$gray700"
                          fontFamily="Inter_500Medium"
                        >
                          {option.name}
                        </Text>
                        <Text
                          fontSize="$xs"
                          color="$gray500"
                          fontFamily="Inter_400Regular"
                          mt="$1"
                        >
                          {option.description}
                        </Text>
                      </VStack>
                    </HStack>
                    <Octicons name="chevron-right" size={20} color={Colors.gray500} />
                  </Pressable>
                  {i !== availableReasons.length - 1 && <Divider />}
                </Box>
              ))
            )}
          </VStack>
        )}

        {/* STEP 2: detalhes */}
        {step === 2 && selectedReason && (
          <VStack w="100%" px={18} pt={3} gap="$4">
            <HStack alignItems="center" gap="$3" mb={2} mt={16}>
              <Box
                bg="$red50"
                borderRadius={20}
                alignItems="center"
                justifyContent="center"
                w={40}
                h={40}
              >
                <Octicons
                  name={getIconForReason(selectedReason.code) as any}
                  size={20}
                  color="#DC2626"
                />
              </Box>
              <VStack flex={1}>
                <Text fontSize="$lg" color="$gray700" fontFamily="Inter_600SemiBold">
                  {selectedReason.name}
                </Text>
                <Text fontSize="$sm" color="$gray500" fontFamily="Inter_400Regular">
                  {selectedReason.description}
                </Text>
              </VStack>
            </HStack>

            <Text fontSize={14} color="$gray600" mb={3}>
              {t(
                "report.description",
                "Por favor, descreva o ocorrido. Assim podemos analisar melhor a denúncia."
              )}
            </Text>

            <Textarea
              size="md"
              w="100%"
              minH={100}
              bg="$gray100"
              borderRadius={10}
              borderWidth={0}
              py={2}
              px={3}
              mb={3}
            >
              <TextareaInput
                value={description}
                onChangeText={setDescription}
                placeholder={t(
                  "report.placeholder",
                  "Descreva o que aconteceu, quando ocorreu, contexto..."
                )}
                role="textbox"
                style={{ color: "#222", fontSize: 16, backgroundColor: "transparent" }}
                maxLength={400}
                autoFocus
                multiline
              />
            </Textarea>

            {/* contador */}
            <Text fontSize="$xs" color="$gray500" textAlign="right" mt={-2} mb={2}>
              {description.length}/400
            </Text>

            <Button
              mt={1}
              py={3}
              px={2}
              bgColor={
                description.trim().length > 0 ? Colors.primaryDefault : "#B2D4F7"
              }
              onPress={handleSubmitReport}
              isDisabled={isSubmitting || description.trim().length === 0}
              w="100%"
            >
              {isSubmitting ? (
                <ButtonIcon>
                  <Spinner color="#FFF" />
                </ButtonIcon>
              ) : (
                <ButtonText fontFamily="$Inter_600SemiBold" size="md" color="#FFF">
                  {t("report.send", "Enviar denúncia")}
                </ButtonText>
              )}
            </Button>
          </VStack>
        )}

        {/* STEP 3: sucesso */}
        {step === 3 && (
          <VStack
            w="100%"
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
              <Octicons name="check-circle" size={48} color={Colors.primaryDefault} />
            </Box>
            <Text fontSize={19} fontWeight="bold" color="#222" mb={1} textAlign="center">
              {t("report.thanksTitle", "Obrigado pela denúncia!")}
            </Text>
            <Text
              fontSize="$sm"
              color="$gray600"
              mb={3}
              textAlign="center"
              lineHeight={20}
            >
              {t(
                "report.thanksMessage",
                "Recebemos sua denúncia. Nossa equipe vai analisar o caso e tomar as medidas cabíveis. Agradecemos sua colaboração para manter nossa comunidade segura."
              )}
            </Text>
            <Button mt={1} py={3} px={2} bgColor={Colors.primaryDefault} onPress={handleClose} w="100%">
              <ButtonText fontFamily="$Inter_600SemiBold" size="md" color="#FFF">
                {t("report.close", "Fechar")}
              </ButtonText>
            </Button>
          </VStack>
        )}
      </ActionsheetContent>
    </Actionsheet>
  );
};
