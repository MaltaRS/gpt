import React, { useEffect, useMemo, useState } from "react";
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
import { mediationService, MediationReasonCode } from "@/connection/transactions/MediationService";

type PaymentMediationProps = {
  transactionId: string | number;
  isOpen: boolean;
  onClose: () => void;
  /** opcional: notificar o pai após sucesso */
  onSubmitted?: (reason: MediationReasonCode, description: string) => void;
};

export const PaymentMediation = ({
  transactionId,
  isOpen,
  onClose,
  onSubmitted,
}: PaymentMediationProps) => {
  const { t } = useTranslation();

  // steps: 1=motivo, 2=detalhes, 3=sucesso
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  type Reason = {
    code: MediationReasonCode;
    name: string;
    description: string;
  };

  const reasons: Reason[] = useMemo(
    () => [
      {
        code: "gave_up",
        name: t("mediation.reason.gaveUp", "Desisti da mensagem"),
        description: t(
          "mediation.reason.gaveUp.desc",
          "Você desistiu de continuar a conversa e quer solicitar mediação."
        ),
      },
      {
        code: "expired",
        name: t("mediation.reason.expired", "Prazo esgotado"),
        description: t(
          "mediation.reason.expired.desc",
          "O prazo de leitura/resposta expirou e você quer rever o pagamento."
        ),
      },
      {
        code: "fraud_scam",
        name: t("mediation.reason.fraud", "Fraude/Golpe"),
        description: t(
          "mediation.reason.fraud.desc",
          "Suspeita de comportamento fraudulento ou golpe na transação."
        ),
      },
      {
        code: "other",
        name: t("mediation.reason.other", "Outros motivos"),
        description: t(
          "mediation.reason.other.desc",
          "Outro motivo não listado acima. Descreva o ocorrido."
        ),
      },
    ],
    [t]
  );

  const [selectedReason, setSelectedReason] = useState<Reason | null>(null);
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    // reset a cada abertura
    setStep(1);
    setSelectedReason(null);
    setDescription("");
    setIsSubmitting(false);
  }, [isOpen]);

  const getIconForReason = (code: MediationReasonCode) => {
    switch (code) {
      case "gave_up":
        return "circle-slash";
      case "expired":
        return "clock";
      case "fraud_scam":
        return "shield-x";
      case "other":
      default:
        return "question";
    }
  };

  const handleClose = () => {
    onClose();
    setTimeout(() => {
      setStep(1);
      setSelectedReason(null);
      setDescription("");
      setIsSubmitting(false);
    }, 250);
  };

  const handleSelectReason = (r: Reason) => {
    setSelectedReason(r);
    setStep(2);
  };

  const handleGoBack = () => {
    setStep(1);
    setSelectedReason(null);
    setDescription("");
  };

  const handleSubmit = async () => {
    if (!selectedReason) return;

    // regra: descrição é obrigatória (mantém consistência e ajuda análise)
    if (description.trim().length === 0) {
      Alert.alert(
        t("mediation.validationErrorTitle", "Erro de Validação"),
        t(
          "mediation.validationErrorMessage",
          "Por favor, descreva o ocorrido para prosseguir."
        )
      );
      return;
    }

    const idNum = Number(transactionId);
    if (!Number.isFinite(idNum)) {
      Alert.alert(
        t("error.title", "Erro"),
        t("mediation.invalidTransaction", "Transação inválida.")
      );
      return;
    }

    setIsSubmitting(true);
    try {
      await mediationService.create({
        transactionId: idNum,
        reason: selectedReason.code,
        description: description.trim(),
      });

      onSubmitted?.(selectedReason.code, description.trim());
      setStep(3);
    } catch (err: any) {
      console.error("Erro ao solicitar mediação:", err);
      Alert.alert(
        t("error.title", "Erro"),
        err?.message ??
          t(
            "mediation.sendError",
            "Não foi possível enviar a solicitação de mediação. Tente novamente."
          )
      );
    } finally {
      setIsSubmitting(false);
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
              ? t("mediation.title", "Mediação")
              : step === 2
              ? t("mediation.details", "Detalhes da mediação")
              : t("mediation.success", "Solicitação enviada")}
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

        {/* STEP 1 */}
        {step === 1 && (
          <VStack w="100%" px={0}>
            <VStack gap="$4" px="$4" pt="$2" pb="$2">
              <Text fontSize="$lg" fontFamily="Inter_600SemiBold" color="$gray800">
                {t("mediation.reasonTitle", "Qual o motivo da mediação?")}
              </Text>
              <Text fontSize="$sm" color="$gray600" fontFamily="Inter_400Regular">
                {t(
                  "mediation.reasonSubtitle",
                  "Explique o que aconteceu para que nossa equipe possa avaliar seu pedido."
                )}
              </Text>
            </VStack>

            {reasons.map((option, i) => (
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
                      bg="$blue50"
                      borderRadius={20}
                      alignItems="center"
                      justifyContent="center"
                      w={40}
                      h={40}
                    >
                      <Octicons
                        name={getIconForReason(option.code) as any}
                        size={20}
                        color={Colors.blue600}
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
                {i !== reasons.length - 1 && <Divider />}
              </Box>
            ))}
          </VStack>
        )}

        {/* STEP 2 */}
        {step === 2 && selectedReason && (
          <VStack w="100%" px={18} pt={3} gap="$4">
            <HStack alignItems="center" gap="$3" mb={2} mt={16}>
              <Box
                bg="$blue50"
                borderRadius={20}
                alignItems="center"
                justifyContent="center"
                w={40}
                h={40}
              >
                <Octicons
                  name={getIconForReason(selectedReason.code) as any}
                  size={20}
                  color={Colors.blue600}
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
                "mediation.description",
                "Descreva o ocorrido com detalhes. Isso ajuda a agilizar a análise."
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
                  "mediation.placeholder",
                  "Ex.: Enviei a mensagem em 12/08, não foi lida dentro do prazo..."
                )}
                style={{ color: "#222", fontSize: 16, backgroundColor: "transparent" }}
                maxLength={500}
                autoFocus
                multiline
              />
            </Textarea>

            <Text fontSize="$xs" color="$gray500" textAlign="right" mt={-2} mb={2}>
              {description.length}/500
            </Text>

            <Button
              mt={1}
              py={3}
              px={2}
              bgColor={description.trim().length > 0 ? Colors.primaryDefault : "#B2D4F7"}
              onPress={handleSubmit}
              isDisabled={isSubmitting || description.trim().length === 0}
              w="100%"
            >
              {isSubmitting ? (
                <ButtonIcon>
                  <Spinner color="#FFF" />
                </ButtonIcon>
              ) : (
                <ButtonText fontFamily="$Inter_600SemiBold" size="md" color="#FFF">
                  {t("mediation.send", "Enviar solicitação")}
                </ButtonText>
              )}
            </Button>
          </VStack>
        )}

        {/* STEP 3 */}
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
              {t("mediation.thanksTitle", "Solicitação de mediação enviada!")}
            </Text>
            <Text
              fontSize="$sm"
              color="$gray600"
              mb={3}
              textAlign="center"
              lineHeight={20}
            >
              {t(
                "mediation.thanksMessage",
                "Recebemos seu pedido. Nossa equipe analisará o caso e retornará com a decisão."
              )}
            </Text>
            <Button mt={1} py={3} px={2} bgColor={Colors.primaryDefault} onPress={handleClose} w="100%">
              <ButtonText fontFamily="$Inter_600SemiBold" size="md" color="#FFF">
                {t("mediation.close", "Fechar")}
              </ButtonText>
            </Button>
          </VStack>
        )}
      </ActionsheetContent>
    </Actionsheet>
  );
};
