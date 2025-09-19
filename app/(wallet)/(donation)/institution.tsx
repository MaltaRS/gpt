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
import { Paragraph, Title, Label, ProfileName, Tag, TabText, Description } from "@/components/typography";
import { Notice } from "@/components/ui/Notice";
import { useTranslation } from "react-i18next";



interface DonationFormData {
  amount: string;
}

export default function DonationInstituitionValuescreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [showModal, setShowModal] = useState(false);
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const pillType: "darkBlue" | "lightBlue" = "darkBlue";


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
    <Paragraph size="sm">
     {t("donation.suggestedAmounts")}
    </Paragraph>

    <HStack gap="$3" flexWrap="wrap" justifyContent="space-between">
      {predefinedAmounts.map((amount) => {
        const isSelected = selectedAmount === amount;

        return (
          <Pressable
            key={amount}
            onPress={() => handlePredefinedAmountPress(amount)}
            bgColor={isSelected ? "$primaryLight" : "$gray100"}
            px="$4"
            py="$2"
            rounded="$full"
            alignItems="center"
            justifyContent="center"
            shadowColor="#000"
            shadowOffset={{ width: 0, height: 1 }}
            shadowOpacity={0.05}
            shadowRadius={1.5}
            minWidth="$20"
          >
            <TabText color={isSelected ? "$primaryDefault" : ""}>
              R$ {amount.toFixed(2).replace(".", ",")}
            </TabText>
          </Pressable>
        );
      })}
    </HStack>
  </VStack>
);


  const AmountSection = () => (
    <VStack width="100%" space="md">
      <Title  size="md" >
        {t("donation.chooseAmount")}
      </Title>

      <PredefinedAmountPills />

      <HStack alignItems="center" space="sm">
        <Box flex={1} height={1} backgroundColor="$gray200" />
        <Paragraph  size="xs" color="$gray500" >
          {t("donation.orEnterAmount")}
        </Paragraph>
        <Box flex={1} height={1} backgroundColor="$gray200" />
      </HStack>

      <MoneyInput 
        name="amount" 
        onMaxPress={handleMaxPress}
        onChangeText={() => setSelectedAmount(null)}
      />

      <HStack alignItems="center">
        <Paragraph size="sm" >
          {t("donation.availableBalance")}&nbsp;
        </Paragraph>
        <Paragraph fontSize="$sm" weight="semibold" >
          {isBalanceLoading ? t("common.loading") : formattedBalance}
        </Paragraph>
      </HStack>

          <Notice
            title={t("donation.notice.title")}
            description={t("donation.notice.description")}
            iconName="heart"
            />  
    </VStack>
  );

  const onSubmit = (data: DonationFormData) => {
    console.log(t("donation.confirmationLog"), data);
    setShowModal(false);
  };

  if (loading) {
    return (
      <BaseContainer>
        <HeaderContainer title={t("donation.title")} />
        <VStack
          flex={1}
          justifyContent="center"
          alignItems="center"
          gap="$4"
          mt="$8"
        >
          <Text fontSize={16} color="$gray700" textAlign="center">
            {t("donation.loading.institution")}
          </Text>
          <Text fontSize={14} color="$gray500" textAlign="center" mt="$2">
           {t("donation.loading.wait")}
          </Text>
        </VStack>
      </BaseContainer>
    );
  }

  if (error || !institution) {
    return (
      <BaseContainer>
        <HeaderContainer title= {t("donation.title")} />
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
             {t("donation.error.title")}
          </Text>
          <Text fontSize={16} color="$gray700" textAlign="center">
            {error
              ? t("donation.error.connectionMessage")
              : t("donation.error.notFoundMessage")}
          </Text>
          <VStack space="sm" width="100%" mt="$4">
            <Button onPress={() => refetch()} variant="outline">
              <ButtonText>{t("common.tryAgain")}</ButtonText>
            </Button>
            <Text fontSize={14} color="$gray500" textAlign="center" mt="$2">
               {t("donation.institutionId")} {id || t("common.notInformed")}
            </Text>
          </VStack>
        </VStack>
      </BaseContainer>
    );
  }

  return (
    <BaseContainer>
      <HeaderContainer title= {t("donation.title")} />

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
            <ButtonText size="lg"
            >
              {t("donation.donateButton")}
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
                  {t("donation.confirmation.title")}
                </Title>

                <Paragraph size="md" color="$gray800" >
                  {t("donation.confirmation.aboutToDonate")}{" "}
                  <Paragraph
                    color="$gray800"
                    size="md"
                  >
                    R$ {methods.watch("amount")}
                  </Paragraph>{" "}
                  {t("donation.confirmation.to")}{" "}
                  <Paragraph
                    color="$gray800"
                    size="sm"
                  >
                    {institution.name}
                  </Paragraph>
                  {t("donation.confirmation.confirmMessage")}
                </Paragraph>

                <VStack mt="$6" mb="$3">
                  <Button onPress={methods.handleSubmit(onSubmit)}>
                    <ButtonText size="lg"

                    >
                     {t("donation.confirmation.confirmButton")}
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