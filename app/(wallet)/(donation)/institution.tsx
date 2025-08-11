import {
  Text,
  VStack,
  HStack,
  Avatar,
  AvatarImage,
  AvatarFallbackText,
  ButtonText,
  Box,
  Divider,
  Pressable,
} from "@/gluestackComponents";

import { BaseContainer } from "@/components/ui/BaseContainer";
import HeaderContainer from "@/components/ui/HeaderContainer";
import { Button } from "@/components/ui/Button";
import { MoneyInput } from "@/components/ui/MoneyInput";
import { Colors } from "@/constants/Colors";

import { useForm, FormProvider } from "react-hook-form";
import { useBalance } from "@/providers/BalanceProvider";
import { formatCurrency } from "@/utils/formatters";

import Pix from "@/assets/icons/appIcons/pix.svg";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

import { useLocalSearchParams } from "expo-router";
import {
  getInstitutionById,
  Institution,
} from "@/connection/wallet/InstitutionConnection";
import { useQuery } from "@tanstack/react-query";

import { useState } from "react";
import {
  Modal,
  View,
  StyleSheet,
  TouchableWithoutFeedback,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface DonationFormData {
  amount: string;
}

export default function DonationInstituitionValuescreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [showModal, setShowModal] = useState(false);
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);

  // Valores predefinidos para as pílulas
  const predefinedAmounts = [100, 250, 500, 1000];

  // Buscar dados da instituição com retry
  const { 
    data: institution, 
    isLoading: loading, 
    error,
    refetch 
  } = useQuery<Institution>({
    queryKey: ["institution", id],
    queryFn: () => getInstitutionById(id as string),
    enabled: !!id,
    retry: 3,
    retryDelay: 1000,
    staleTime: 5 * 60 * 1000,
  });

  const methods = useForm<DonationFormData>({ defaultValues: { amount: "" } });
  const { balance, isLoading: isBalanceLoading } = useBalance();

  const formattedBalance =
    balance !== null ? formatCurrency(balance / 100) : "R$ 0,00";

  const handleMaxPress = () => {
    if (balance !== null) {
      methods.setValue(
        "amount",
        (balance / 100).toFixed(2).replace(".", ",")
      );
      setSelectedAmount(null);
    }
  };

  const handlePredefinedAmountPress = (amount: number) => {
    setSelectedAmount(amount);
    methods.setValue("amount", amount.toFixed(2).replace(".", ","));
  };

  const HeaderInfoProfile = () => {
    if (!institution) return null;
  
    // Formata cada tag para capitalizar a primeira letra
    const formattedTags = institution.tags.map(tag =>
      tag.charAt(0).toUpperCase() + tag.slice(1).toLowerCase()
    );
  
    return (
      <VStack>
        <VStack alignItems="center" justifyContent="center" gap="$4">
          <Avatar size="xl" rounded="$md" bg="#fff">
            <AvatarFallbackText>{institution.name}</AvatarFallbackText>
            <AvatarImage
              source={{ uri: institution.image }}
              alt={institution.name}
              style={{
                width: "100%",
                height: "100%",
                borderRadius: 12, 
              }}
            />
          </Avatar>
  
          <VStack gap="$1" alignItems="center">
            <HStack gap="$1" alignItems="center" justifyContent="center">
              <Text fontFamily="$Inter_600SemiBold" size="md" color="$gray800">
                {institution.name}
              </Text>
              <MaterialIcons name="verified" size={18} color="#00B3FF" />
            </HStack>
  
            <HStack gap="$1" alignItems="center" justifyContent="center">
              <Text
                size="xs"
                color="$gray600"
                lineHeight="$xs"
                fontFamily="$Inter_500Medium"
              >
                {formattedTags.join(", ")}
              </Text>
              <HStack gap="2" alignItems="center" justifyContent="center">
                <Ionicons
                    name="location-outline" 
                    size={12}
                    color={Colors.gray700}
                />
              <Text fontFamily="$Inter_400Regular" size="xs" color="$gray600">
                {institution.city}
                {institution.state ? ` - ${institution.state}` : ""}
              </Text>
              </HStack>
            </HStack>
          </VStack>
  
          <Divider />
        </VStack>
      </VStack>
    );
  };


  const PredefinedAmountPills = () => (
    <VStack space="sm">
      <Text fontFamily="$Inter_500Medium" size="sm" color="$gray700">
        Valores sugeridos:
      </Text>
      <HStack space="sm" flexWrap="wrap" justifyContent="space-between">
        {predefinedAmounts.map(amount => (
          <Pressable
            key={amount}
            onPress={() => handlePredefinedAmountPress(amount)}
            flex={1}
            minWidth="$20"
          >
            <Box
              backgroundColor={selectedAmount === amount ? "#00a8ff25" : "$gray100"}
              borderRadius="$full"
              paddingHorizontal="$3"
              paddingVertical="$2"
              alignItems="center"
              borderWidth={selectedAmount === amount ? 0 : 1}
              borderColor="$gray100"
            >
              <Text
                fontFamily="$Inter_600SemiBold"
                size="sm"
                color={selectedAmount === amount ? "#00a8ff" : "$gray700"}
              >
                R$ {amount}
              </Text>
            </Box>
          </Pressable>
        ))}
      </HStack>
    </VStack>
  );

  const AmountSection = () => (
    <VStack width="100%" space="md">
      <Text fontFamily="$Inter_400Regular" size="md" color="$gray700">
        Escolha o valor que deseja doar para a instituição.
      </Text>

      <PredefinedAmountPills />

      <HStack alignItems="center" space="sm">
        <Box flex={1} height={1} backgroundColor="$gray200" />
        <Text fontFamily="$Inter_400Regular" size="xs" color="$gray500">
          ou digite um valor
        </Text>
        <Box flex={1} height={1} backgroundColor="$gray200" />
      </HStack>

      <MoneyInput 
        name="amount" 
        onMaxPress={handleMaxPress}
        onChangeText={() => setSelectedAmount(null)}
      />

      <HStack alignItems="center">
        <Text fontSize="$md" fontFamily="$Inter_400Regular" color="$gray500">
          Saldo disponível:&nbsp;
        </Text>
        <Text fontSize="$md" fontFamily="$Inter_600SemiBold" color="$gray800">
          {isBalanceLoading ? "Carregando..." : formattedBalance}
        </Text>
      </HStack>
      <Box mt="$4"
              backgroundColor="$blue50"
              borderRadius="$lg"
              p="$4"
              borderLeftWidth={4}
              borderLeftColor="#00a8ff"
          >
              <HStack alignItems="flex-start" space="sm">
                  <Ionicons
                      name="heart"
                      size={20}
                      color="#0097E6"
                  />
                  <VStack flex={1} space="xs" >
                      <Text
                          fontFamily="$Inter_600SemiBold"
                          fontSize="$sm"
                          color="#0097E6"
                      >
                          Doe e ajude a transformar o nosso mundo.
                      </Text>
                      <Text
                          fontFamily="$Inter_400Regular"
                          fontSize="$xs"
                          color="#0097E6"
                          lineHeight="$sm"
                      >
                          A sua doação será creditada 100% na conta da instituição. Todo o processo é feito através do nosso parceiros de pagamento Stripe.
                      </Text>
                  </VStack>
              </HStack>
          </Box>

      
    </VStack>
  );

  const onSubmit = (data: DonationFormData) => {
    console.log("Doação confirmada:", data);
    setShowModal(false);
  };

  if (loading) {
    return (
      <BaseContainer>
        <HeaderContainer title="Doação" />
        <VStack
          flex={1}
          justifyContent="center"
          alignItems="center"
          gap="$4"
          mt="$8"
        >
          <Text fontSize={16} color="$gray700" textAlign="center">
            Carregando dados da instituição...
          </Text>
          <Text fontSize={14} color="$gray500" textAlign="center" mt="$2">
            Por favor, aguarde um momento.
          </Text>
        </VStack>
      </BaseContainer>
    );
  }

  if (error || !institution) {
    return (
      <BaseContainer>
        <HeaderContainer title="Doação" />
        <VStack
          flex={1}
          justifyContent="center"
          alignItems="center"
          px="$4"
          space="md"
        >
          <Text
            fontSize={18}
            fontFamily="$heading"
            color="$red600"
            textAlign="center"
          >
            Ops! Algo deu errado
          </Text>
          <Text fontSize={16} color="$gray700" textAlign="center">
            {error
              ? "Não foi possível carregar os dados da instituição. Verifique sua conexão com a internet."
              : "A instituição que você está procurando não foi encontrada ou pode ter sido removida."}
          </Text>
          <VStack space="sm" width="100%" mt="$4">
            <Button onPress={() => refetch()} variant="outline">
              <ButtonText>Tentar novamente</ButtonText>
            </Button>
            <Text fontSize={14} color="$gray500" textAlign="center" mt="$2">
              ID da instituição: {id || "Não informado"}
            </Text>
          </VStack>
        </VStack>
      </BaseContainer>
    );
  }

  return (
    <BaseContainer>
      <HeaderContainer title="Doação" />

      <FormProvider {...methods}>
        <VStack flex={1} width="$full" gap="$4" mt="$6">
          <HeaderInfoProfile />
          <AmountSection />
        </VStack>

        <Box mb="$6">
          <Button
            onPress={() => setShowModal(true)}
            disabled={!methods.watch("amount")}
          >
            <ButtonText
              textAlign="center"
              fontFamily="$Inter_600SemiBold"
              size="xl"
              lineHeight={24}
              letterSpacing={0.2}
            >
              Doar
            </ButtonText>
          </Button>
        </Box>
      </FormProvider>

      <Modal
        visible={showModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowModal(false)}
      >
        <TouchableWithoutFeedback onPress={() => setShowModal(false)}>
          <View style={styles.overlay}>
            <TouchableWithoutFeedback>
              <View style={styles.modalContainer}>
                <View style={styles.closeIconContainer}>
                  <TouchableWithoutFeedback onPress={() => setShowModal(false)}>
                    <Ionicons
                      name="close"
                      size={18}
                      color={Colors.gray700}
                    />
                  </TouchableWithoutFeedback>
                </View>

                <Text
                  fontFamily="$Inter_600SemiBold"
                  mb="$6"
                  color="$gray800"
                  fontSize="$lg"
                >
                  Confirmação de doação
                </Text>

                <Text fontSize="$md" color="$gray800" fontFamily="$Inter_400Regular" >
                  Você está prestes a doar{" "}
                  <Text
                    fontFamily="$Inter_600SemiBold"
                    color="$gray800"
                    fontSize="$md"
                  >
                    R$ {methods.watch("amount")}
                  </Text>{" "}
                  para{" "}
                  <Text
                    fontFamily="$Inter_600SemiBold"
                    color="$gray800"
                    fontSize="$md"
                  >
                    {institution.name}
                  </Text>
                  . Deseja confirmar essa ação? Sua contribuição fará a
                  diferença!
                </Text>

                <VStack mt="$6" mb="$3">
                  <Button onPress={methods.handleSubmit(onSubmit)}>
                    <ButtonText
                      textAlign="center"
                      fontFamily="$Inter_600SemiBold"
                      size="xl"
                      lineHeight={24}
                      letterSpacing={0.2}
                    >
                      Confirmar doação
                    </ButtonText>
                  </Button>
                </VStack>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </BaseContainer>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  modalContainer: {
    width: "100%",
    backgroundColor: "#fff",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 12,
    paddingTop: 24,
    position: "relative",
  },
  closeIconContainer: {
    position: "absolute",
    top: 20,
    backgroundColor: Colors.gray100,
    borderRadius: 18,
    right: 20,
    padding: 8,
    zIndex: 1,
  },
  modalText: {
    fontSize: 15,
    color: "#444",
    lineHeight: 22,
  },
});
