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
import { HeaderModal } from "../ui/HeaderModal";
import { Description, Tag, Title } from "../typography";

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
        name: t("mediation.reason.gaveUp"),
        description: t("mediation.reason.gaveUp.desc"),
      },
      {
        code: "expired",
        name: t("mediation.reason.expired"),
        description: t("mediation.reason.expired.desc"),
      },
      {
        code: "fraud_scam",
        name: t("mediation.reason.fraud"),
        description: t("mediation.reason.fraud.desc"),
      },
      {
        code: "other",
        name: t("mediation.reason.other"),
        description: t("mediation.reason.other.desc"),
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
        t("mediation.validationErrorTitle"),
        t("mediation.validationErrorMessage")
      );
      return;
    }

    const idNum = Number(transactionId);
    if (!Number.isFinite(idNum)) {
      Alert.alert(t("error.title"), t("mediation.invalidTransaction"));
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
        t("error.title"),
        err?.message ?? t("mediation.sendError")
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Actionsheet isOpen={isOpen} onClose={handleClose} zIndex={999}>
        <ActionsheetBackdrop  />
        <ActionsheetContent
          style={{
            minHeight: step === 3 ? 400 : 380,
            borderTopWidth: 0,
            shadowColor: "#000",
            shadowOpacity: 0.03,
            elevation: 5,
          }}
        >
   
      <HeaderModal
          title={
            step === 1
              ? t("mediation.title")
              : step === 2
              ? t("mediation.details")
              : t("mediation.success")
          }
          leftIcon={step === 2 ? "arrow-left" : undefined}
          onLeftPress={step === 2 ? handleGoBack : undefined}
          rightIcon={step !== 3 ? "x" : undefined}
          onRightPress={step !== 3 ? handleClose : undefined}
        />


        {/* STEP 1 - Abre o Modal as 4 opcoes */}
        {step === 1 && (
          <VStack w="100%" px={0}>
            
            <VStack gap="$4" px="$4" pt="$2" pb="$2">
              <Title>
                {t("mediation.reasonTitle")}
              </Title>
              <Description>
                {t("mediation.reasonSubtitle")}
              </Description>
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
                        <Title size="md">
                          {option.name}
                        </Title>
                        <Description>
                          {option.description}
                        </Description>
                    </VStack>

                  </HStack>
                  <Octicons name="chevron-right" size={20} color={Colors.gray500} />
                </Pressable>
                {i !== reasons.length - 1 && <Divider />}
              </Box>
            ))}
          </VStack>
        )}

        {/* STEP 2 - o Modal que abre depois se selecionar, pra Detalhes da Denuncia  */}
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
                <Title>
                  {selectedReason.name}
                </Title>
                <Description>
                  {selectedReason.description}
                </Description>
              </VStack>
            </HStack>

            <Divider />

            <Tag size="sm">
              {t("mediation.description")}
            </Tag>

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
                placeholder={t("mediation.placeholder")}
                style={{ color: "#222", fontSize: 16, backgroundColor: "transparent" }}
                maxLength={500}
                autoFocus
                multiline
              />
            </Textarea>

            <Tag color="$gray500" textAlign="right" >
              {description.length}/500
            </Tag>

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
                  {t("mediation.send")}
                </ButtonText>
              )}
            </Button>
          </VStack>
        )}

        {/* STEP 3 Sucesso / Confirma -  */}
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

            <Text fontSize={19} fontWeight="bold" color="red" mb={1} textAlign="center">
              {t("mediation.thanksTitle")}
            </Text>

            <Tag>
              {t("mediation.thanksMessage")}
            </Tag>

            <Button py={3} px={2} bgColor={Colors.primaryDefault} onPress={handleClose} w="100%">
              <ButtonText  color="#FFF">
                {t("mediation.close")}
              </ButtonText>
            </Button>

          </VStack>
        )}
      </ActionsheetContent>
    </Actionsheet>
  );
};