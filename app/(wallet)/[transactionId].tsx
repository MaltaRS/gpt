import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";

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
} from "@/gluestackComponents";

import { Download, Shield, Info, MessageCircle } from "lucide-react-native";

import { PaymentMethodsDetails } from "@/components/payment/PaymentMethodsDetails";
import { BaseContainer } from "@/components/BaseContainer";
import { Feather } from "@expo/vector-icons";
import { Colors } from "@/constants/Colors";
import { GoBack } from "@/components/utils/GoBack";
import TitleInfo from "@/components/utils/TitleInfo";
import { Notice } from "@/components/utils/Notice";
import Row from "@/components/Row";

import { findTransactionById } from "@/connection/transactions/TransactionConnection";
import { getPaymentMethods } from "@/connection/wallet/WalletConnection";

import { useBalance } from "@/providers/BalanceProvider";
import { Fragment } from "react";
import { formatDate } from "@/utils/formatters";

export default function DetailInfoMsgScreen() {
    const router = useRouter();
    const { transactionId } = useLocalSearchParams();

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
            <Text
                flex={1}
                textAlign="center"
                fontFamily="$Inter_500Medium"
                fontSize={16}
                color={Colors.gray800}
                lineHeight={24}
            >
                Detalhes da transação
            </Text>
            <Menu
                placement="bottom right"
                bgColor="$white"
                rounded={12}
                py="$0"
                trigger={({ ...triggerProps }) => (
                    <Pressable
                        p="$2"
                        borderRadius="full"
                        alignItems="center"
                        justifyContent="center"
                        backgroundColor={Colors.gray100}
                        rounded={18}
                        {...triggerProps}
                    >
                        <Feather
                            name="more-vertical"
                            size={18}
                            color={Colors.gray800}
                        />
                    </Pressable>
                )}
            >
                <Menu.Item
                    onPress={() => console.log("Comprovante")}
                    justifyContent="flex-start"
                    alignItems="center"
                    py="$3"
                    pl="$4"
                    textValue="Comprovante"
                >
                    <Download size={16} color={Colors.gray800} />
                    <Text
                        ml="$3"
                        fontSize={14}
                        color="$black"
                        fontWeight="$medium"
                    >
                        Comprovante
                    </Text>
                </Menu.Item>

                <Menu.Item
                    onPress={() => console.log("Mediação")}
                    justifyContent="flex-start"
                    alignItems="center"
                    py="$3"
                    pl="$4"
                    textValue="Mediação"
                >
                    <Shield size={16} color={Colors.gray800} />
                    <Text
                        ml="$3"
                        fontSize={14}
                        color="$black"
                        fontWeight="$medium"
                    >
                        Mediação
                    </Text>
                </Menu.Item>

                <Menu.Item
                    onPress={() => console.log("Ajuda")}
                    justifyContent="flex-start"
                    alignItems="center"
                    py="$3"
                    pl="$4"
                    textValue="Ajuda"
                >
                    <Info size={16} color={Colors.gray800} />
                    <Text
                        ml="$3"
                        fontSize={14}
                        color="$black"
                        fontWeight="$medium"
                    >
                        Ajuda
                    </Text>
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
            <TitleInfo title="Informações do remetente" />

            <HStack alignItems="center" px="$2" gap="$4">
                <Avatar
                    width={60}
                    height={60}
                    mt="$1"
                    mb="$2"
                    bg="#00a8ff25"
                    position="relative"
                >
                    <AvatarFallbackText size="2xl">{name}</AvatarFallbackText>
                    <AvatarImage
                        width={60}
                        height={60}
                        source={logo ? { uri: logo } : undefined}
                        alt={`Foto de perfil de ${name}`}
                    />
                </Avatar>
                <VStack flex={1}>
                    <Text
                        size="md"
                        fontFamily="Inter_500Medium"
                        color="$gray600"
                    >
                        {name}
                    </Text>
                    <Text
                        size="xs"
                        fontFamily="Inter_400Regular"
                        color="$gray500"
                    >
                        {description}
                    </Text>
                </VStack>
                {conversationId && (
                    <Pressable
                        onPress={() =>
                            router.push(`/(conversations)/${conversationId}`)
                        }
                        p="$2"
                        borderRadius="$md"
                        backgroundColor={Colors.blue50}
                        borderWidth={1}
                        borderColor={Colors.blue200}
                    >
                        <MessageCircle size={20} color={Colors.blue600} />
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
            <Text size="md" fontFamily="Inter_400Regular" color="$gray600">
                {title}
            </Text>
            {description && (
                <Text
                    size="md"
                    fontFamily="Inter_400Regular"
                    color="$gray800"
                    flex={1}
                >
                    {description}
                </Text>
            )}
        </HStack>
    );

    const ValorDetails = ({
        title,
        description,
    }: {
        title: string;
        description: string;
    }) => (
        <HStack
            gap="$4"
            mt="$2"
            alignItems="center"
            justifyContent="space-between"
        >
            <TitleInfo title="Valor total:" />
            <Text size="md" fontFamily="Inter_700Bold" color="$gray700">
                {description}
            </Text>
        </HStack>
    );

    const TitleTypeMensage = () => (
        <VStack>
            <VStack gap="$2">
                <TitleInfo title="Detalhes da transação" />
                <HStack justifyContent="space-between">
                    <Text
                        size="md"
                        fontFamily="Inter_400Regular"
                        color="$gray600"
                    >
                        Tipo:
                    </Text>
                    <Text size="sm" fontFamily="Inter_700Bold" color="$gray700">
                        {getTransactionTypeDescription()}
                    </Text>
                </HStack>
                <HStack justifyContent="space-between">
                    <Text
                        size="md"
                        fontFamily="Inter_400Regular"
                        color="$gray600"
                    >
                        Assunto:
                    </Text>
                    <Text size="sm" fontFamily="Inter_700Bold" color="$gray700">
                        {getTitleTypeMensage()}
                    </Text>
                </HStack>
            </VStack>
            <Row />
        </VStack>
    );

    const getTransactionTypeDescription = () => {
        if (!transaction) return "Não informado";

        switch (transaction.type) {
            case "PAYMENT":
                return "Pagamento";
            case "DEPOSIT":
                return "Recebimento";
            case "WITHDRAWAL":
                return "Saque";
            case "REFUND":
                return "Reembolso";
            default:
                return "Não informado";
        }
    };

    const getTitleTypeMensage = () => {
        if (transaction?.intention === "CHAT_APRESENTATION") {
            return "Apresentação paga";
        } else if (transaction?.intention === "AUTOMATIC_DEPOSIT") {
            return "Depósito automático";
        } else if (transaction?.intention === "DEPOSIT") {
            return "Depósito";
        } else {
            return "Não informado";
        }
    };

    const getStatusColor = (availability: string) => {
        switch (availability) {
            case "AVAILABLE":
                return { bg: "#E4FAE6", text: "green", label: "Disponível" };
            case "WAITING":
                return { bg: "#FEF3C7", text: "#D97706", label: "Pendente" };
            case "PENDING":
                return {
                    bg: "#F3F4F6",
                    text: "#6B7280",
                    label: "Aguardando",
                };
            case "ANALYSIS":
                return { bg: "#F3F4F6", text: "#6B7280", label: "Em análise" };
            case "CANCELLED":
                return { bg: "#F3F4F6", text: "#6B7280", label: "Cancelado" };
            default:
                return {
                    bg: "#F3F4F6",
                    text: "#6B7280",
                    label: "Não informado",
                };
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
                        Transação não encontrada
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
        <BaseContainer>
            <VStack gap="$4">
                <LocalHeaderContainer />

                {transaction.destination && (
                    <DetailInfoUser
                        logo={transaction.destination.icon || ""}
                        name={transaction.destination.name}
                        description={`${transaction.type === "PAYMENT" ? "Enviado" : "Recebido"} dia ${formatDate(transaction.createdAt)}`}
                    />
                )}

                <TitleTypeMensage />

                <VStack width="$full" gap="$2">
                    <HStack alignItems="center" justifyContent="space-between">
                        <TitleInfo title="Detalhes do pagamento" />
                        <VStack
                            alignItems="center"
                            justifyContent="center"
                            borderRadius={30}
                            backgroundColor={statusInfo.bg}
                        >
                            <Text
                                px="$4"
                                py="$2"
                                fontSize="$2xs"
                                color={statusInfo.text}
                                bold
                            >
                                {statusInfo.label}
                            </Text>
                        </VStack>
                    </HStack>

                    <VStack gap="$2">
                        {transaction.items && transaction.items.length > 0 ? (
                            transaction.items.map(
                                (item: any, index: number) => (
                                    <BodyDetails
                                        key={index}
                                        title={`${item.name}:`}
                                        description={formatAmount(
                                            item.amount * item.quantity,
                                        )}
                                    />
                                ),
                            )
                        ) : (
                            <BodyDetails
                                title="Descrição:"
                                description={
                                    transaction.description || "Sem descrição"
                                }
                            />
                        )}

                        <ValorDetails
                            title="Valor total:"
                            description={formatAmount(transaction.amount)}
                        />
                    </VStack>
                </VStack>

                <Divider />

                {transaction.paymentMethods && (
                    <Fragment>
                        <VStack width="$full" gap="$2">
                            <TitleInfo title="Forma do pagamento" />
                            <PaymentMethodsDetails
                                showTitle={false}
                                formattedBalance={formattedBalance}
                                paymentMethodsData={paymentMethodsData}
                                selectedPaymentMethods={selectedPaymentMethods}
                                totalAmount={formatAmount(
                                    transaction.amount,
                                ).replace("R$ ", "")}
                                selectedInstallments={
                                    transaction.installments || 1
                                }
                            />
                        </VStack>
                        <Divider />
                    </Fragment>
                )}

                <VStack width="$full" gap="$2">
                    <TitleInfo title="Id da transação" />
                    <BodyDetails title={transaction.id} />
                </VStack>

                <Pressable
                    mt="$4"
                    onPress={() => router.push("/(wallet)/(donation)/list")}
                >
                    <Notice
                        title="Doe para uma causa"
                        description="Você pode escolher em doar o valor da mensagem"
                        iconName="heart"
                        iconColor={Colors.blue500}
                        borderLeftColor={Colors.blue400}
                        backgroundColor={Colors.blue50}
                    />
                </Pressable>
            </VStack>
        </BaseContainer>
    );
}
