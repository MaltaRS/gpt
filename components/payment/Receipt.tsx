import {
    Actionsheet,
    ActionsheetBackdrop,
    ActionsheetContent,
    ActionsheetDragIndicatorWrapper,
    ActionsheetDragIndicator,
    ActionsheetItem,
    VStack,
    HStack,
    Divider,
    Text,
    Pressable,
} from "@/gluestackComponents";

import { Download } from "lucide-react-native";

import DimberGrayLogo from "@/assets/icons/DimberLogoGray.svg";

import { PaymentItems } from "@/app/(conversations)/[conversationId]";

import { User } from "@/Context/AuthProvider";

import { Colors } from "@/constants/Colors";

import { PaymentMethods } from "./PaymentMethodSelection";

import { PaymentMethodsResponse } from "@/connection/wallet/WalletConnection";

import { formatSuccessDate } from "@/utils/dateFormat";
import { GoBack } from "../utils/GoBack";
import { PaymentMethodsDetails } from "./PaymentMethodsDetails";

type ReceiptProps = {
    showReceipt: boolean;
    handleCloseReceipt: () => void;
    contact: User | undefined;
    paymentItems: PaymentItems;
    totalAmount: string;
    transactionId: string;
    selectedPaymentMethods: PaymentMethods;
    paymentMethodsData: PaymentMethodsResponse | undefined;
    formattedBalance: string;
    selectedInstallments: number;
    successfullAt?: string;
};

export const Receipt = ({
    showReceipt,
    handleCloseReceipt,
    contact,
    paymentItems,
    totalAmount,
    transactionId,
    selectedPaymentMethods,
    paymentMethodsData,
    formattedBalance,
    selectedInstallments,
    successfullAt,
}: ReceiptProps) => {
    return (
        <Actionsheet
            isOpen={showReceipt}
            onClose={handleCloseReceipt}
            zIndex={999}
        >
            <ActionsheetBackdrop bgColor="#000" />
            <ActionsheetContent zIndex={999} bgColor="white">
                <ActionsheetDragIndicatorWrapper>
                    <ActionsheetDragIndicator bgColor="#000" />
                </ActionsheetDragIndicatorWrapper>
                <ActionsheetItem>
                    <VStack pt="$2" gap="$2" w="$full">
                        <HStack
                            gap="$2"
                            h={22}
                            alignItems="center"
                            justifyContent="space-between"
                        >
                            <GoBack
                                onPress={handleCloseReceipt}
                                transparent
                                iconSize={22}
                                icon="close"
                            />
                            <Text
                                fontSize={19}
                                color="#000"
                                fontFamily="$Inter_600SemiBold"
                                lineHeight={20}
                                textAlign="center"
                            >
                                Comprovante
                            </Text>
                            <Pressable
                                p="$2"
                                alignItems="center"
                                justifyContent="center"
                                rounded="$full"
                                onPress={() => {}}
                            >
                                <Download size={20} color={Colors.gray700} />
                            </Pressable>
                        </HStack>
                        <VStack gap="$4" pt="$7" pb="$6">
                            <HStack gap="$2" alignItems="center">
                                <DimberGrayLogo
                                    height={28}
                                    width={28}
                                    style={{ marginBottom: 6 }}
                                />
                                <Text
                                    fontFamily="$Inter_600SemiBold"
                                    fontSize={28}
                                    color="$gray500"
                                    lineHeight={40}
                                    pb="$1"
                                >
                                    dimber
                                </Text>
                            </HStack>
                            <VStack pt="$1">
                                <Text
                                    size="lg"
                                    fontFamily="$Inter_600SemiBold"
                                    color="$black"
                                >
                                    Sua mensagem foi enviada para{" "}
                                    {contact?.name}!
                                </Text>
                                <Text
                                    size="sm"
                                    fontFamily="$Inter_600SemiBold"
                                    color="$gray500"
                                    pt={2}
                                >
                                    {successfullAt
                                        ? formatSuccessDate(successfullAt)
                                        : ""}
                                </Text>
                            </VStack>
                        </VStack>
                        <Divider mb="$2" bgColor="$gray200" />
                        <VStack gap="$4">
                            <Text
                                fontFamily="$Inter_700Bold"
                                color="$black"
                                size="lg"
                                lineHeight={20}
                            >
                                Informações do Serviço
                            </Text>
                            <VStack gap="$2">
                                {paymentItems
                                    .filter(
                                        (item: any) =>
                                            Number(
                                                item.amount * item.quantity,
                                            ) > 0,
                                    )
                                    .map((item: any, index: number) => (
                                        <HStack
                                            key={index}
                                            justifyContent="space-between"
                                        >
                                            <Text
                                                color="$gray700"
                                                fontSize={17}
                                            >
                                                {item.name}
                                            </Text>
                                            <Text
                                                color="$gray700"
                                                fontSize={18}
                                                fontFamily="$Inter_600Regular"
                                            >
                                                R${" "}
                                                {(
                                                    (item.amount *
                                                        item.quantity) /
                                                    100
                                                )
                                                    .toFixed(2)
                                                    .replace(".", ",")}
                                            </Text>
                                        </HStack>
                                    ))}
                                <HStack
                                    key={String(paymentItems.length + 1)}
                                    justifyContent="space-between"
                                    mt="$1"
                                >
                                    <Text color="$gray700" fontSize={17}>
                                        Valor total
                                    </Text>
                                    <Text
                                        fontFamily="$Inter_600SemiBold"
                                        color="#000"
                                        fontSize={18}
                                    >
                                        R$ {totalAmount}
                                    </Text>
                                </HStack>
                            </VStack>
                            <Divider mb="$2" bgColor="$gray200" />
                            <VStack gap="$4">
                                <PaymentMethodsDetails
                                    totalAmount={totalAmount}
                                    selectedInstallments={selectedInstallments}
                                    formattedBalance={formattedBalance}
                                    paymentMethodsData={paymentMethodsData}
                                    selectedPaymentMethods={
                                        selectedPaymentMethods
                                    }
                                />
                            </VStack>
                            <Divider mb="$2" bgColor="$gray200" />
                            <VStack gap="$2">
                                <Text
                                    fontFamily="$Inter_600SemiBold"
                                    color="$black"
                                    size="xl"
                                    lineHeight={20}
                                >
                                    ID da transação
                                </Text>
                                <Text
                                    color="$gray900"
                                    fontSize={14}
                                    fontFamily="$Inter_400Regular"
                                    lineHeight={20}
                                >
                                    {transactionId}
                                </Text>
                            </VStack>
                        </VStack>
                    </VStack>
                </ActionsheetItem>
            </ActionsheetContent>
        </Actionsheet>
    );
};