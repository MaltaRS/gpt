import { Fragment } from "react";
import { Divider, HStack, VStack } from "@/gluestackComponents";

import { PaymentMethods } from "./PaymentMethodSelection";
import { PaymentMethodsResponse } from "@/connection/wallet/WalletConnection";

import { Paragraph,  Tag, Label, Description, Title } from "@/components/typography";
import { useTranslation } from "react-i18next";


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
      const { t } = useTranslation(); // ✅ aqui
    const card = paymentMethodsData?.paymentMethods.find(
        (method) => method.id === selectedPaymentMethods.cardId,
    );

    return (
        <VStack gap="$4" >
            {showTitle && (
                <Label
                    size="sm"  >
                        {t("paymentDetails.methodTitle")}

                </Label>
            )}
            <VStack>

                {selectedPaymentMethods.balance && (
                   <VStack>                                           
                        <VStack gap="$2">
                            <HStack justifyContent="space-between">
                                <Description  >
                                     {t("paymentMethods.balance.label")}:
                                </Description>
                                <Description                                 
                                    weight="semibold" >
                                    R${" "}
                                    {formattedBalance > totalAmount
                                    ? formattedBalance
                                    : totalAmount}
                                </Description>
                            </HStack>
                        </VStack>
                    </VStack>

                )}
                
                {selectedPaymentMethods.useCard && (
                    <VStack>
                        <HStack justifyContent="space-between" >
                            <Description>
                                  {t("paymentMethods.card.label")}:
                            </Description>
                            <Description 
                                weight="semibold"
                            >
                                R$ {totalAmount}
                            </Description>
                        </HStack>
                    </VStack>

                )}
                {selectedPaymentMethods.cardId && (
                       <VStack gap="$4" marginTop="$1" >
                            <HStack justifyContent="space-between" >
                                <Tag                                  
                                    size="sm" 
                                >
                                    {card?.cardBrand} ••••
                                    {card?.last4}
                                </Tag>
                                <Tag size="sm" >
                                    {selectedInstallments}x de R${" "}
                                    {(
                                        parseFloat(totalAmount.replace(",", ".")) /
                                        selectedInstallments
                                    )
                                        .toFixed(2)
                                        .replace(".", ",")}{" "}
                                    {t("paymentDetails.interest")}
                                </Tag>
                            </HStack>


                        <Divider />
                        <HStack justifyContent="space-between" >
                            <Title
                                size="md" >
                                {t("paymentDetails.totalAmount")}:
                            </Title>
                            <Title 
                                weight="semibold"
                                size="md"
                            >
                                R$ {totalAmount}
                            </Title>
                        </HStack>

                        </VStack>


                )}
                {selectedPaymentMethods.pix && (
                    <HStack justifyContent="space-between">
                        <Description>
                            {t("paymentMethods.pix.label")}:
                        </Description>
                        <Description                          
                            weight="semibold" >
                            R$ {totalAmount}
                        </Description>
                    </HStack>
                )}
                
            </VStack>
        </VStack>
    );
};