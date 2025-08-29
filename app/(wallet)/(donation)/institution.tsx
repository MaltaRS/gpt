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
import { Paragraph, Title, Label, ProfileName, Tag } from "@/components/typography";
import { Notice } from "@/components/ui/Notice";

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
          <Avatar size="xl" rounded="$md" bg={ Colors.backgroundDefault}>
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
              <ProfileName >
                {institution.name}
              </ProfileName>
              <MaterialIcons name="verified" size={12} color="#00B3FF" />
            </HStack>
  
            <HStack gap="$1" alignItems="center" justifyContent="center">
              <Tag size="xs"

              >
                {formattedTags.join(", ")}
              </Tag>
              <HStack gap="2" alignItems="center" justifyContent="center">
                <Ionicons
                    name="location-outline" 
                    size={12}
                    color={Colors.gray600}
                />
              <Paragraph size="xs" color="$gray500">
                {institution.city}
                {institution.state ? ` - ${institution.state}` : ""}
              </Paragraph>
              </HStack>
            </HStack>
          </VStack>
  
          <Divider />
        </VStack>
      </VStack>
    );
  };


  const PredefinedAmountPills = () => (
    <VStack gap="$4">
      <Paragraph >
        Valores sugeridos:
      </Paragraph>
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
              <Paragraph size="sm" weight="medium"
                color={selectedAmount === amount ? "#00a8ff" : "$gray700"}
              >
                R$ {amount}
              </Paragraph>
            </Box>
          </Pressable>
        ))}
      </HStack>
    </VStack>
  );

  const AmountSection = () => (
    <VStack width="100%" space="md">
      <Title  size="md" >
        Escolha o valor que deseja doar para a instituição.
      </Title>

      <PredefinedAmountPills />

      <HStack alignItems="center" space="sm">
        <Box flex={1} height={1} backgroundColor="$gray200" />
        <Paragraph  size="xs" color="$gray500" >
          ou digite um valor
        </Paragraph>
        <Box flex={1} height={1} backgroundColor="$gray200" />
      </HStack>

      <MoneyInput 
        name="amount" 
        onMaxPress={handleMaxPress}
        onChangeText={() => setSelectedAmount(null)}
      />

      <HStack alignItems="center">
        <Paragraph >
          Saldo disponível:&nbsp;
        </Paragraph>
        <Paragraph fontSize="$md" weight="semibold" >
          {isBalanceLoading ? "Carregando..." : formattedBalance}
        </Paragraph>
      </HStack>

          <Notice
            title="Doe e ajude a transformar o nosso mundo."
            description={"A sua doação será creditada 100% na conta da instituição. Todo o processo é feito através do nosso parceiros de pagamento Stripe."}
            iconName="heart"
            iconColor={Colors.primaryDefault}   // cor do ícone (e da borda esquerda)
            textColor={Colors.gray600} 
            backgroundColor="$primaryLight"    // cor do texto (opcional; se omitir, usa iconColor)
            />
     

      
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

                <Title mb="$6" >
                  Confirmação de doação
                </Title>

                <Paragraph size="md" color="$gray800" >
                  Você está prestes a doar{" "}
                  <Paragraph
                    color="$gray800"
                    size="md"
                  >
                    R$ {methods.watch("amount")}
                  </Paragraph>{" "}
                  para{" "}
                  <Paragraph
                    color="$gray800"
                    size="md"
                  >
                    {institution.name}
                  </Paragraph>
                  . Deseja confirmar essa ação? Sua contribuição fará a
                  diferença!
                </Paragraph>

                <VStack mt="$6" mb="$3">
                  <Button onPress={methods.handleSubmit(onSubmit)}>
                    <ButtonText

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