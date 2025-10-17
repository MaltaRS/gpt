import React, { Fragment, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

import {
  Text,
  VStack,
  HStack,
  Divider,
  Pressable,
  Menu,
  Spinner,
  Box,
  Avatar,
  AvatarFallbackText,
  AvatarImage,
  Icon,
} from "@/gluestackComponents";

import { Download, Shield, Info, MessageCircle, MoreVertical } from "lucide-react-native";

import { PaymentMethodsDetails } from "@/components/payment/PaymentMethodsDetails";
import { BaseContainer } from "@/components/ui/BaseContainer";
import { GoBack } from "@/components/ui/GoBack";
import TitleInfo from "@/components/ui/TitleInfo";
import { Notice } from "@/components/ui/Notice";
import Row from "@/components/ui/Row";

import { findTransactionById } from "@/connection/transactions/TransactionConnection";
import { getPaymentMethods } from "@/connection/wallet/WalletConnection";

import { PaymentMediation } from "@/components/payment/PaymentMediation";

import { useBalance } from "@/providers/BalanceProvider";
import { formatDate } from "@/utils/formatters";
import { Paragraph, ProfileName, Tag, Title, Label } from "@/components/typography";

export default function DetailInfoMsgScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { transactionId } = useLocalSearchParams();

  const [showMediationModal, setShowMediationModal] = useState(false);

  const { balance } = useBalance();

  const formattedBalance = balance
    ? (balance / 100).toFixed(2).replace(".", ",")
    : "0,00";

  const { data: transaction, isLoading: isLoadingTransaction } = useQuery({
    queryKey: ["transaction", transactionId],
    queryFn: () => findTransactionById(transactionId as string),
    enabled: !!transactionId,
  });

  const { data: paymentMethodsData } = useQuery({
    queryKey: ["paymentMethods"],
    queryFn: getPaymentMethods,
  });

  const conversationId = transaction?.conversationId;

  const LocalHeaderContainer = () => (
    <HStack justifyContent="space-between" alignItems="center">
      <GoBack onPress={() => router.back()} />
      <Title flex={1} textAlign="center" size="md">
        {t("transactionDetails.title")}
      </Title>

      <Menu
        placement="bottom right"
        bg="$surface"
        rounded={12}
        py="$0"
        trigger={({ ...triggerProps }) => (
          <Pressable
            p="$2"
            rounded="$full"
            alignItems="center"
            justifyContent="center"
            bg="$background100"
            {...triggerProps}
          >
            <Icon as={MoreVertical} size="sm" color="$iconColor" />
          </Pressable>
        )}
      >
        <Menu.Item
          onPress={() => console.log("Comprovante")}
          justifyContent="flex-start"
          alignItems="center"
          py="$3"
          pl="$4"
          textValue={t("transactionDetails.menu.receipt")}
        >
          <HStack alignItems="center" space="sm">
            <Icon as={Download} size="sm" color="$text800" />
            <Paragraph size="sm">{t("transactionDetails.menu.receipt")}</Paragraph>
          </HStack>
        </Menu.Item>

        <Menu.Item
          onPress={() => setShowMediationModal(true)}
          justifyContent="flex-start"
          alignItems="center"
          py="$3"
          pl="$4"
          textValue={t("transactionDetails.menu.mediation")}
        >
          <HStack alignItems="center" space="sm">
            <Icon as={Shield} size="sm" color="$text800" />
            <Paragraph size="sm">{t("transactionDetails.menu.mediation")}</Paragraph>
          </HStack>
        </Menu.Item>

        <Menu.Item
          onPress={() =>
            router.push({
              pathname: "/(config)/(app)/help",
              params: { category: "Pagamento" },
            })
          }
          justifyContent="flex-start"
          alignItems="center"
          py="$3"
          pl="$4"
          textValue={t("transactionDetails.menu.help")}
        >
          <HStack alignItems="center" space="sm">
            <Icon as={Info} size="sm" color="$text800" />
            <Paragraph size="sm">{t("transactionDetails.menu.help")}</Paragraph>
          </HStack>
        </Menu.Item>
      </Menu>
    </HStack>
  );

  const DetailInfoUser = ({
    logo,
    name,
    description,
  }: {
    logo: string;
    name: string;
    description: string;
  }) => (
    <VStack gap="$4" mt="$2">
      <TitleInfo title={t("transactionDetails.senderInfo")} />

      <HStack alignItems="center" px="$2" gap="$4">
        <Avatar size="md">
          <AvatarFallbackText size="2xl">{name}</AvatarFallbackText>
          <AvatarImage source={logo ? { uri: logo } : undefined} alt={`Foto de perfil de ${name}`} />
        </Avatar>

        <VStack flex={1}>
          <ProfileName>{name}</ProfileName>
          <Tag size="xs" color="$gray500">
            {description}
          </Tag>
        </VStack>

        {conversationId && (
          <Pressable
            onPress={() => router.push(`/(conversations)/${conversationId}`)}
            p="$2"
            rounded="$md"
            bg="$primaryLight"
            borderWidth={1}
            borderColor="$primaryDefault"
          >
            <Icon as={MessageCircle} size="sm" color="$primaryDefault" />
          </Pressable>
        )}
      </HStack>

      <Divider />
    </VStack>
  );

  const BodyDetails = ({
    title,
    description,
  }: {
    title: string;
    description?: string;
  }) => (
    <HStack gap="$4" alignItems="center" justifyContent="space-between">
      <Paragraph size="sm">{title}</Paragraph>
      {description && <Paragraph size="sm">{description}</Paragraph>}
    </HStack>
  );

  const ValorDetails = ({
    title,
    description,
  }: {
    title: string;
    description: string;
  }) => (
    <HStack gap="$4" alignItems="center" justifyContent="space-between">
      <TitleInfo title={t("transactionDetails.totalAmount")} />
      <Paragraph size="md" weight="semibold">
        {description}
      </Paragraph>
    </HStack>
  );

  const TitleTypeMensage = () => (
    <VStack>
      <VStack gap="$2">
        <Label>{t("transactionDetails.transactionDetails")}</Label>
        <HStack justifyContent="space-between">
          <Paragraph size="sm">{t("transactionDetails.type")}</Paragraph>
          <Paragraph size="sm" weight="semibold">
            {getTransactionTypeDescription()}
          </Paragraph>
        </HStack>
        <HStack justifyContent="space-between">
          <Paragraph size="sm">{t("transactionDetails.subject")}</Paragraph>
          <Paragraph size="sm" weight="semibold">
            {getTitleTypeMensage()}
          </Paragraph>
        </HStack>
      </VStack>
      <Row />
    </VStack>
  );

  const getTransactionTypeDescription = () => {
    if (!transaction) return t("transactionDetails.notInformed");

    switch (transaction.type) {
      case "PAYMENT":
        return t("transactionDetails.types.payment");
      case "DEPOSIT":
        return t("transactionDetails.types.deposit");
      case "WITHDRAWAL":
        return t("transactionDetails.types.withdrawal");
      case "REFUND":
        return t("transactionDetails.types.refund");
      default:
        return t("transactionDetails.notInformed");
    }
  };

  const getTitleTypeMensage = () => {
    if (transaction?.intention === "CHAT_APRESENTATION") {
      return t("transactionDetails.intentions.paidPresentation");
    } else if (transaction?.intention === "AUTOMATIC_DEPOSIT") {
      return t("transactionDetails.intentions.automaticDeposit");
    } else if (transaction?.intention === "DEPOSIT") {
      return t("transactionDetails.intentions.deposit");
    } else {
      return t("transactionDetails.notInformed");
    }
  };

  // Usa apenas tokens existentes do tema
  const getStatusColor = (availability: string) => {
    switch (availability) {
      case "AVAILABLE":
        return { bg: "$green100", text: "$green700", label: t("transactionDetails.status.available") };
      case "WAITING":
        return { bg: "$amber100", text: "$amber600", label: t("transactionDetails.status.pending") };
      case "PENDING":
        return { bg: "$gray100", text: "$gray600", label: t("transactionDetails.status.waiting") };
      case "ANALYSIS":
        return { bg: "$gray100", text: "$gray600", label: t("transactionDetails.status.underAnalysis") };
      case "CANCELLED":
        return { bg: "$gray100", text: "$gray600", label: t("transactionDetails.status.cancelled") };
      default:
        return { bg: "$gray100", text: "$gray600", label: t("transactionDetails.notInformed") };
    }
  };

  const formatAmount = (amount: number) => {
    return `R$ ${(amount / 100).toFixed(2).replace(".", ",")}`;
  };

  if (isLoadingTransaction) {
    return (
      <BaseContainer>
        <LocalHeaderContainer />
        <Box flex={1} justifyContent="center" alignItems="center">
          <Spinner size="large" />
        </Box>
      </BaseContainer>
    );
  }

  if (!transaction) {
    return (
      <BaseContainer>
        <LocalHeaderContainer />
        <Box flex={1} justifyContent="center" alignItems="center">
          <Text size="lg" color="$gray600">
            {t("transactionDetails.transactionNotFound")}
          </Text>
        </Box>
      </BaseContainer>
    );
  }

  const statusInfo = getStatusColor(transaction.availability ?? "");

  const selectedPaymentMethods = {
    balance:
      transaction.type === "PAYMENT" &&
      !transaction.cardBrand &&
      !Object.keys(transaction.paymentMethods ?? []).includes("pix"),
    useCard: !!transaction.cardBrand,
    cardId: transaction.cardBrand ? 1 : null,
    pix: Object.keys(transaction.paymentMethods ?? []).includes("pix"),
  };

  return (
    <Fragment>
      <BaseContainer>
        <VStack gap="$4">
          <LocalHeaderContainer />

          {transaction.destination && (
            <DetailInfoUser
              logo={transaction.destination.icon || ""}
              name={transaction.destination.name}
              description={`${
                transaction.type === "PAYMENT" ? t("transactionDetails.sent") : t("transactionDetails.received")
              } ${t("transactionDetails.day")} ${formatDate(transaction.createdAt)}`}
            />
          )}

          <TitleTypeMensage />

          <VStack width="$full" gap="$2">
            <HStack alignItems="center" justifyContent="space-between">
              <Label>{t("transactionDetails.paymentDetails")}</Label>
              <VStack alignItems="center" justifyContent="center" rounded={30} bg={statusInfo.bg}>
                <Text px="$4" py="$2" fontSize="$2xs" color={statusInfo.text} bold>
                  {statusInfo.label}
                </Text>
              </VStack>
            </HStack>

            <VStack gap="$2">
              {transaction.items && transaction.items.length > 0 ? (
                transaction.items.map((item: any, index: number) => (
                  <BodyDetails
                    key={index}
                    title={`${item.name}:`}
                    description={formatAmount(item.amount * item.quantity)}
                  />
                ))
              ) : (
                <BodyDetails
                  title={t("transactionDetails.description")}
                  description={transaction.description || t("transactionDetails.noDescription")}
                />
              )}
            </VStack>
          </VStack>

          <Divider />

          {transaction.paymentMethods && (
            <Fragment>
              <VStack width="$full" gap="$2">
                <Label>{t("transactionDetails.paymentMethod")}</Label>
                <PaymentMethodsDetails
                  showTitle={false}
                  formattedBalance={formattedBalance}
                  paymentMethodsData={paymentMethodsData}
                  selectedPaymentMethods={selectedPaymentMethods}
                  totalAmount={formatAmount(transaction.amount).replace("R$ ", "")}
                  selectedInstallments={transaction.installments || 1}
                />
              </VStack>
              <Divider />

              <ValorDetails
                title={t("transactionDetails.totalAmount")}
                description={formatAmount(transaction.amount)}
              />
              <Divider />
            </Fragment>
          )}

          <VStack width="$full" gap="$2">
            <Label>{t("transactionDetails.transactionId")}</Label>
            <BodyDetails title={transaction.id} />
          </VStack>

          <Pressable mt="$4" onPress={() => router.push("/(wallet)/(donation)/list")}>
            <Notice
              title={t("transactionDetails.donateTitle")}
              description={t("transactionDetails.donateDescription")}
              iconName="heart"
            />
          </Pressable>
        </VStack>
      </BaseContainer>

      {/* Modal de Mediação */}
      {transaction && (
        <PaymentMediation
          transactionId={transaction.id}
          isOpen={showMediationModal}
          onClose={() => setShowMediationModal(false)}
        />
      )}
    </Fragment>
  );
}
