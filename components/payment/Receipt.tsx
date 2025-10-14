import {Actionsheet, ActionsheetBackdrop, ActionsheetContent, ActionsheetDragIndicatorWrapper, ActionsheetDragIndicator, ActionsheetItem, VStack, HStack, Divider, Text, Pressable, useToken} from "@/gluestackComponents";

import { Download } from "lucide-react-native";
import { useTranslation } from "react-i18next";


import DimberGrayLogo from "@/assets/icons/DimberLogoGray.svg";

import LogoDimber from "@/assets/icons/LogoDimber.svg";

import { PaymentItems } from "@/app/(conversations)/[conversationId]";

import { User } from "@/Context/AuthProvider";

import { Colors } from "@/constants/Colors";

import { PaymentMethods } from "./PaymentMethodSelection";

import { PaymentMethodsResponse } from "@/connection/wallet/WalletConnection";

import { formatSuccessDate } from "@/utils/dateFormat";
import { GoBack } from "../ui/GoBack";
import { PaymentMethodsDetails } from "./PaymentMethodsDetails";
import { Title, Description, Tag, Label } from "../typography";
import { HeaderModal } from "../ui/HeaderModal";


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
    const { t } = useTranslation();
    const iconColor = useToken("colors", "iconColor");
    

    return (
        <Actionsheet
            isOpen={showReceipt}
            onClose={handleCloseReceipt}
            zIndex={999}
        >
            <ActionsheetBackdrop/>
            <ActionsheetContent bgColor="$background0">
               
       
            <HeaderModal
            title= {t("receipt.title")}
            leftIcon="x"
            onLeftPress={handleCloseReceipt}
            rightSlot={
                <Pressable
                p="$2"
                alignItems="center"
                justifyContent="center"
                rounded="$full"
                onPress={() => {}}
                >
                <Download size={20} color={iconColor} />
                </Pressable>
            }
            />
    

                <ActionsheetItem>
                <VStack gap="$4" w="$full">
                        
                        <VStack gap="$4" mt="$2">
                            <HStack gap="$2" alignItems="center">
                                <DimberGrayLogo
                                    height={28}
                                    width={28}
                                    style={{ marginBottom: -4 }}
                                />
                                <LogoDimber
                                    height={24}
                                    width={98}
                                    style={{ color: '$text500' }} 
                                />
                            </HStack>
                            
                            <VStack>
                                <Title >
                                    <Title>
                                       {t("receipt.messageSent", { name: contact?.name })}
                                    </Title>

                                </Title>
                                <Description 
                                    size="sm"
                                    pt={2}
                                >
                                    {successfullAt
                                        ? formatSuccessDate(successfullAt)
                                        : ""}
                                </Description>
                            </VStack>

                             <Divider />

                        </VStack>
                        <VStack gap="$4">
                            <Label>
                                 {t("receipt.serviceInfo")}
                            </Label>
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
                                            <Description>
                                                {item.name}:
                                            </Description>
                                            <Description
                                                weight="semibold"
                                            >
                                                R${" "}
                                                {(
                                                    (item.amount *
                                                        item.quantity) /
                                                    100
                                                )
                                                    .toFixed(2)
                                                    .replace(".", ",")}
                                            </Description>
                                        </HStack>
                                    ))}
                                <HStack
                                    key={String(paymentItems.length + 1)}
                                    justifyContent="space-between"
                                    mt="$1"
                                >
                                    <Title size="md" >
                                          {t("receipt.totalAmount")}
                                    </Title>
                                    <Title
                                       size="md" >
                                        R$ {totalAmount}
                                    </Title>
                                </HStack>
                            </VStack>

                            <Divider />
                            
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
                            <Divider />
                            <VStack gap="$4">
                                <Label >
                                     {t("receipt.transactionId")}
                                </Label>
                                <Description>
                                    {transactionId}
                                </Description>
                            </VStack>
                        </VStack>
                    </VStack>
                </ActionsheetItem>
            </ActionsheetContent>
        </Actionsheet>
    );
};