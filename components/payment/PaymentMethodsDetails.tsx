import { Fragment } from "react";

import { Text, HStack, VStack } from "@/gluestackComponents";

import { Paragraph, ProfileName, Tag, Title } from "@/components/typography";

import { PaymentMethods } from "./PaymentMethodSelection";

import { PaymentMethodsResponse } from "@/connection/wallet/WalletConnection";

export const PaymentMethodsDetails = ({
    showTitle = true,
    selectedPaymentMethods,
    paymentMethodsData,
    formattedBalance,
    totalAmount,
    selectedInstallments,
}: {
    showTitle?: boolean;
    selectedPaymentMethods: PaymentMethods;
    paymentMethodsData: PaymentMethodsResponse | undefined;
    formattedBalance: string;
    totalAmount: string;
    selectedInstallments: number;
}) => {
    const card = paymentMethodsData?.paymentMethods.find(
        (method) => method.id === selectedPaymentMethods.cardId,
    );

    return (
        <Fragment>
            {showTitle && (
                <Title
                    size="lg"
                >
                    Forma de pagamento
                </Title>
            )}
            <VStack>
                {selectedPaymentMethods.balance && (
                    <HStack justifyContent="space-between">
                        <Paragraph
                            size="md"
                        >
                            Saldo da carteira:
                        </Paragraph>
                        <Paragraph 
                            weight="semibold"
                            size="md"
                        >
                            R${" "}
                            {formattedBalance > totalAmount
                                ? formattedBalance
                                : totalAmount}
                        </Paragraph>
                    </HStack>
                )}
                {selectedPaymentMethods.useCard && (
                    <HStack justifyContent="space-between">
                        <Paragraph
                            size="md"
                        >
                            Cartão de crédito:
                        </Paragraph>
                        <Paragraph 
                            weight="semibold"
                            size="md"
                        >
                            R$ {totalAmount}
                        </Paragraph>
                    </HStack>
                )}
                {selectedPaymentMethods.cardId && (
                    <HStack justifyContent="space-between">
                        <Text
                            fontFamily="novaBody"
                            lineHeight={22}
                            color="$gray400"
                            fontSize={16}
                        >
                            {card?.cardBrand} ••••
                            {card?.last4}
                        </Text>
                        <Text
                            fontFamily="novaBody"
                            lineHeight={22}
                            color="$gray400"
                            fontSize={14}
                        >
                            {selectedInstallments}x de R${" "}
                            {(
                                parseFloat(totalAmount.replace(",", ".")) /
                                selectedInstallments
                            )
                                .toFixed(2)
                                .replace(".", ",")}{" "}
                            sem juros
                        </Text>
                    </HStack>
                )}
                {selectedPaymentMethods.pix && (
                    <HStack justifyContent="space-between">
                        <Text color="$gray800" fontSize={17}>
                            Pix
                        </Text>
                        <Text
                            fontFamily="$jakartHeading"
                            color="#000"
                            fontSize={18}
                        >
                            R$ {totalAmount}
                        </Text>
                    </HStack>
                )}
            </VStack>
        </Fragment>
    );
};
