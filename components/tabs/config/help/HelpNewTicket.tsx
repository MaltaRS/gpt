import React, { useEffect, useMemo, useState } from "react";
import { Alert } from "react-native";
import { useTranslation } from "react-i18next";
import {Actionsheet, ActionsheetBackdrop, ActionsheetContent, ActionsheetDragIndicator, ActionsheetDragIndicatorWrapper, VStack, HStack, Pressable, Divider, Text, ButtonIcon, ButtonText, Spinner, Box, Textarea, TextareaInput, useToken} from "@/gluestackComponents";
import Octicons from "@expo/vector-icons/Octicons";
import { Button } from "@/components/ui/Button";
import { Colors } from "@/constants/Colors";
import { supportService, HelpCategoryCode } from "@/connection/help/SupportService";

type HelpNewTicketProps = {
  isOpen: boolean;
  onClose: () => void;
  /** opcional: disparado após criar com sucesso */
  onCreated?: (category: HelpCategoryCode, description: string) => void;
};

export const HelpNewTicket = ({ isOpen, onClose, onCreated }: HelpNewTicketProps) => {
  const { t } = useTranslation();

  // steps: 1 = escolher motivo, 2 = detalhes, 3 = sucesso
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  type Item = { code: HelpCategoryCode; name: string; description: string };

  const items: Item[] = useMemo(
    () => [
      {
        code: "payment",
        name: t("help.category.payment", "Pagamento"),
        description: t(
          "help.category.payment.desc",
          "Cobrança, reembolso, recibo ou outro assunto financeiro."
        ),
      },
      {
        code: "account",
        name: t("help.category.account", "Conta"),
        description: t(
          "help.category.account.desc",
          "Acesso, verificação, dados do perfil ou configurações."
        ),
      },
      {
        code: "message",
        name: t("help.category.message", "Mensagem"),
        description: t(
          "help.category.message.desc",
          "Problemas com envio, leitura, prazo ou notificações."
        ),
      },
      {
        code: "other",
        name: t("help.category.other", "Outros motivos"),
        description: t(
          "help.category.other.desc",
          "Outro assunto que não está listado acima."
        ),
      },
    ],
    [t]
  );

  const [selected, setSelected] = useState<Item | null>(null);
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setStep(1);
    setSelected(null);
    setDescription("");
    setIsSubmitting(false);
  }, [isOpen]);

  const getIcon = (code: HelpCategoryCode) => {
    switch (code) {
      case "payment":
        return "credit-card";
      case "account":
        return "person";
      case "message":
        return "comment-discussion";
      case "other":
      default:
        return "question";
    }
  };

  const handleClose = () => {
    onClose();
    setTimeout(() => {
      setStep(1);
      setSelected(null);
      setDescription("");
      setIsSubmitting(false);
    }, 250);
  };

  const handleSelect = (item: Item) => {
    setSelected(item);
    setStep(2);
  };

  const handleBack = () => {
    setStep(1);
    setSelected(null);
    setDescription("");
  };

  const handleSubmit = async () => {
    if (!selected) return;

    if (description.trim().length === 0) {
      Alert.alert(
        t("help.validationErrorTitle", "Erro de Validação"),
        t("help.validationErrorMessage", "Por favor, descreva o ocorrido.")
      );
      return;
    }

    setIsSubmitting(true);
    try {
      await supportService.createTicket({
        category: selected.code,
        description: description.trim(),
      });
      onCreated?.(selected.code, description.trim());
      setStep(3);
    } catch (err: any) {
      console.error("Erro ao criar chamado:", err);
      Alert.alert(
        t("error.title", "Erro"),
        err?.message ?? t("help.sendError", "Não foi possível abrir o chamado.")
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Actionsheet isOpen={isOpen} onClose={handleClose} zIndex={999}>
      <ActionsheetBackdrop backgroundColor="#0006" />
      <ActionsheetContent
        bgColor="$white"
        borderTopLeftRadius={18}
        borderTopRightRadius={18}
        px={0}
        pt={0}
        style={{
          minHeight: step === 3 ? 400 : 380,
          borderTopWidth: 0,
          shadowColor: "$black",
          shadowOpacity: 0.03,
          elevation: 5,
        }}
      >
        <ActionsheetDragIndicatorWrapper>
          <ActionsheetDragIndicator bgColor="$text100" />
        </ActionsheetDragIndicatorWrapper>

        {/* Header */}
        <HStack w="100%" justifyContent="space-between" alignItems="center" px={12} mt="$1">
          {step === 2 ? (
            <Pressable
              onPress={handleBack}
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
              <Octicons name="arrow-left" size={20} color="$background0" />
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
              ? t("help.newTicket.title", "Abrir novo chamado")
              : step === 2
              ? t("help.newTicket.details", "Detalhes do chamado")
              : t("help.newTicket.success", "Chamado criado")}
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
              <Octicons name="x" size={22} color="$background0" />
            </Pressable>
          )}
        </HStack>

        {/* STEP 1 */}
        {step === 1 && (
          <VStack w="100%" px={0}>
            <VStack gap="$4" px="$4" pt="$2" pb="$2">
              <Text fontSize="$lg" fontFamily="Inter_600SemiBold" color="$gray800">
                {t("help.newTicket.reasonTitle", "Qual é o assunto do seu chamado?")}
              </Text>
              <Text fontSize="$sm" color="$gray600" fontFamily="Inter_400Regular">
                {t(
                  "help.newTicket.reasonSubtitle",
                  "Escolha uma categoria para direcionarmos seu atendimento."
                )}
              </Text>
            </VStack>

            {items.map((option, i) => (
              <Box key={option.code}>
                <Pressable
                  onPress={() => handleSelect(option)}
                  bg="$white"
                  w="100%"
                  py={16}
                  px={18}
                  alignItems="flex-start"
                  borderRadius={0}
                  flexDirection="row"
                  justifyContent="space-between"
                  style={({ pressed }) => ({
                    backgroundColor: pressed ? "$coolGray50" : "$white",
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
                        name={getIcon(option.code) as any}
                        size={20}
                        color={Colors.blue600}
                      />
                    </Box>
                    <VStack flex={1}>
                      <Text fontSize="$md" color="$gray700" fontFamily="Inter_500Medium">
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
                {i !== items.length - 1 && <Divider />}
              </Box>
            ))}
          </VStack>
        )}

        {/* STEP 2 */}
        {step === 2 && selected && (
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
                  name={getIcon(selected.code) as any}
                  size={20}
                  color={Colors.blue600}
                />
              </Box>
              <VStack flex={1}>
                <Text fontSize="$lg" color="$gray700" fontFamily="Inter_600SemiBold">
                  {selected.name}
                </Text>
                <Text fontSize="$sm" color="$gray500" fontFamily="Inter_400Regular">
                  {selected.description}
                </Text>
              </VStack>
            </HStack>

            <Text fontSize={14} color="$gray600" mb={3}>
              {t(
                "help.newTicket.description",
                "Descreva o que aconteceu para que possamos ajudar."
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
                  "help.newTicket.placeholder",
                  "Escreva aqui os detalhes do seu problema..."
                )}
                style={{ color: "$background0", fontSize: 16, backgroundColor: "transparent" }}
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
              bgColor={description.trim().length > 0 ? Colors.primaryDefault : "$darkBlue100"}
              onPress={handleSubmit}
              isDisabled={isSubmitting || description.trim().length === 0}
              w="100%"
            >
              {isSubmitting ? (
                <ButtonIcon>
                  <Spinner color="$white" />
                </ButtonIcon>
              ) : (
                <ButtonText fontFamily="$Inter_600SemiBold" size="md" color="$white">
                  {t("help.newTicket.send", "Abrir chamado")}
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
            <Text fontSize={19} fontWeight="bold" color="$background0" mb={1} textAlign="center">
              {t("help.newTicket.thanksTitle", "Chamado aberto com sucesso!")}
            </Text>
            <Text
              fontSize="$sm"
              color="$gray600"
              mb={3}
              textAlign="center"
              lineHeight={20}
            >
              {t(
                "help.newTicket.thanksMessage",
                "Recebemos sua solicitação e vamos analisar o quanto antes."
              )}
            </Text>
            <Button mt={1} py={3} px={2} bgColor={Colors.primaryDefault} onPress={handleClose} w="100%">
              <ButtonText fontFamily="$Inter_600SemiBold" size="md" color="$white">
                {t("help.newTicket.close", "Fechar")}
              </ButtonText>
            </Button>
          </VStack>
        )}
      </ActionsheetContent>
    </Actionsheet>
  );
};

export default HelpNewTicket;
