import { Fragment } from "react";

import { Text, HStack, VStack } from "@/gluestackComponents";

import { Paragraph, ProfileName, Tag, Title, Label } from "@/components/typography";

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
                <Label
                    size="sm"
                >
                    Forma de pagamento
                </Label>
            )}
            <VStack>
                {selectedPaymentMethods.balance && (
                    <HStack justifyContent="space-between">
                        <Paragraph
                            size="sm"
                        >
                            Saldo da carteira:
                        </Paragraph>
                        <Paragraph 
                            weight="semibold"
                            size="sm"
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
                            size="sm"
                        >
                            Cartão de crédito:
                        </Paragraph>
                        <Paragraph 
                            weight="semibold"
                            size="sm"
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
                        <Paragraph
                            size="sm"
                        >
                            Pix:
                        </Paragraph>
                        <Paragraph
                            size="sm"
                            weight="semibold"
                        >
                            R$ {totalAmount}
                        </Paragraph>
                    </HStack>
                )}
            </VStack>
        </Fragment>
    );
};
