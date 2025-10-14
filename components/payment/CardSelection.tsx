import { Fragment, useState, useEffect, useRef } from "react";
import { Modal, SafeAreaView } from "react-native";
import { useRouter } from "expo-router";

import { useTranslation } from "react-i18next";

import {VStack, Text, ScrollView, InputField, HStack, Pressable, Divider, Button, ButtonText, Box, useToken} from "@/gluestackComponents";

import { useQuery } from "@tanstack/react-query";

import {
  getPaymentMethods,
  PaymentMethod,
} from "@/connection/wallet/WalletConnection";

import { CheckCircle2, Plus } from "lucide-react-native";
import Mastercard from "@/assets/icons/cardBrands/mastercard.svg";
import Visa from "@/assets/icons/cardBrands/visa.svg";

import { SkeletonBox } from "../ui/SkeletonBox";
import { Colors } from "@/constants/Colors";
import { Input } from "@/components/ui/Input";

// IMPORTA A TELA PARA USAR DENTRO DO MODAL
import NewCard from "@/app/(wallet)/(card)/newcard";


type CardSelectionProps = {
  onCardSelected: (cardId: number) => void;
  onInstallmentsSelected: (installments: number) => void;
  selectedCardId?: number | null;
  onNoCardsAvailable?: () => void;
  /** Novo: callback para abrir a tela de novo cartão (opcional). */
  onAddNewCard?: () => void;
};

export const CardSelection = ({
  onCardSelected,
  onInstallmentsSelected,
  selectedCardId,
  onNoCardsAvailable,
  onAddNewCard,
}: CardSelectionProps) => {
  const { t } = useTranslation();
  const primaryDefault = useToken("colors", "primaryDefault");

  const router = useRouter();
  const [selectedInstallments, setSelectedInstallments] = useState("1");

  // ➕ CONTROLA O MODAL POR CIMA DO ACTIONSHEET
  const [newCardOpen, setNewCardOpen] = useState(false);
  const navGuard = useRef(false);

  const openNewCard = () => {
    if (onAddNewCard) {
      // se o pai quiser controlar, respeite
      onAddNewCard();
      return;
    }
    if (navGuard.current) return;
    navGuard.current = true;
    setNewCardOpen(true);
    setTimeout(() => (navGuard.current = false), 300);
  };

  const { data: paymentMethodsData, isLoading } = useQuery({
    queryKey: ["paymentMethods"],
    queryFn: getPaymentMethods,
    // opcional: garante refetch ao focar
    refetchOnWindowFocus: true,
    refetchOnMount: "always",
  });

  // Notifica o pai quando não há cartões
  useEffect(() => {
    if (!isLoading && (paymentMethodsData?.paymentMethods.length ?? 0) === 0) {
      onNoCardsAvailable?.();
    }
  }, [isLoading, paymentMethodsData, onNoCardsAvailable]);

  const handleCardPress = (cardId: number) => {
    onCardSelected(cardId);
  };

  const handleInstallmentsChange = (value: string) => {
    // Aceita 1 dígito (1–6)
    const onlyDigits = value.replace(/\D/g, "");
    const first = onlyDigits.slice(0, 1);
    const num = parseInt(first || "1", 10);

    if (num > 6) {
      setSelectedInstallments("6");
      onInstallmentsSelected(6);
      return;
    } else if (num < 1) {
      setSelectedInstallments("1");
      onInstallmentsSelected(1);
      return;
    }

    setSelectedInstallments(first || "1");
    onInstallmentsSelected(num);
  };

  // quando não há callback do pai, abre o Modal local (por cima)
  const goToAddNewCard = () => {
    if (onAddNewCard) onAddNewCard();
    else openNewCard();
  };

  const cards = paymentMethodsData?.paymentMethods ?? [];

  return (
    <VStack gap="$4">
      <ScrollView showsVerticalScrollIndicator={false}>
        {isLoading ? (
          <VStack space="md">
            {[1, 2, 3].map((index) => (
              <Fragment key={index}>
                <HStack
                  borderWidth={1}
                  borderColor="$border200"
                  padding={15}
                  borderRadius={10}
                  alignItems="center"
                  width="100%"
                  height={85}
                  justifyContent="space-between"
                  marginTop={20}
                  backgroundColor="$background0"
                >
                  <HStack alignItems="center" gap="$4">
                    <SkeletonBox width={34} height={34} borderRadius={17} />
                    <VStack gap="$2">
                      <SkeletonBox width={120} height={20} />
                      <SkeletonBox width={180} height={16} />
                    </VStack>
                  </HStack>
                  <SkeletonBox width={24} height={24} />
                </HStack>
              </Fragment>
            ))}
          </VStack>
        ) : (
          <Fragment>
            {cards.map((paymentMethod: PaymentMethod) => {
              const isSelected = selectedCardId === paymentMethod.id;
              const CardIcon =
                paymentMethod.cardBrand?.toLowerCase() === "visa"
                  ? Visa
                  : Mastercard;

              return (
                <Pressable
                  key={paymentMethod.id}
                  onPress={() => handleCardPress(paymentMethod.id)}
                >
                  <VStack
                    borderWidth={1}
                    borderColor={isSelected ? "$primaryDefault" : "$border200"}
                    rounded={20}
                    mb="$3"
                    bgColor="$background0"
                  >
                    <HStack
                      alignItems="center"
                      justifyContent="space-between"
                      borderBottomWidth={isSelected ? 1 : 0}
                      borderBottomColor={"$border200"}
                      p="$4"
                    >
                      <HStack alignItems="center" gap="$3">
                        {isSelected && (
                          <CheckCircle2
                            size={24}
                            color={Colors.primaryDefault}
                            style={{ marginRight: 10 }}
                          />
                        )}
                        <CardIcon width={34} height={34} />
                        <VStack>
                          <Text fontSize={18} color="$text700" bold>
                             {t("cardSelection.credit")}
                          </Text>
                          <Text fontSize={16} color="$text700">
                            {paymentMethod.cardBrand} crédito ••••
                            {paymentMethod.last4}
                          </Text>
                        </VStack>
                      </HStack>
                    </HStack>

                    {isSelected && (
                      <VStack gap="$3" p="$4">
                        <VStack gap="$2">
                          <Text fontSize={17.5} bold color="$text700">
                             {t("cardSelection.installments")}
                          </Text>
                          <Input borderColor="$border200">
                            <InputField
                              value={selectedInstallments}
                              onChangeText={handleInstallmentsChange}
                              keyboardType="numeric"
                            />
                          </Input>
                        </VStack>
                      </VStack>
                    )}
                  </VStack>
                </Pressable>
              );
            })}

            {/* Quando NÃO há cartões, CTA central que abre o MODAL por cima */}
            {cards.length === 0 && (
              <Box mt="$4" alignItems="center" w="$full">
                <Button bgColor="$transparent" onPress={openNewCard}>
                  <ButtonText textAlign="center" color="$primaryDefault">
                     {t("cardSelection.addNewCard")}
                  </ButtonText>
                </Button>
              </Box>
            )}

            {/* Quando HÁ cartões, item no final que abre o MODAL por cima */}
            {cards.length > 0 && (
              <Fragment>
                <Pressable onPress={goToAddNewCard}>
                  <HStack
                    mt="$4"
                    px="$2"
                    alignItems="center"
                    justifyContent="space-between"
                  >
                    <HStack alignItems="center" gap="$2">
                      <Plus size={20} color={Colors.primaryDefault} />
                      <Text
                        fontSize={16}
                        color="$primaryDefault"
                        fontFamily="$Inter_600SemiBold"
                      >
                        {t("cardSelection.addNewCard")}
                      </Text>
                    </HStack>
                  </HStack>
                </Pressable>
              </Fragment>
            )}
          </Fragment>
        )}
      </ScrollView>

      {/* MODAL POR CIMA DE TUDO (incluindo Actionsheet) */}
      <Modal
        visible={newCardOpen}
        animationType="slide"
        presentationStyle="overFullScreen"
        statusBarTranslucent
        onRequestClose={() => setNewCardOpen(false)}
      >
        <SafeAreaView style={{ flex: 1, backgroundColor: "$white" }}>
          {/* Reaproveita a mesma tela; ela chama onClose() ao salvar/voltar */}
          <NewCard onClose={() => setNewCardOpen(false)} />
        </SafeAreaView>
      </Modal>
    </VStack>
  );
};
