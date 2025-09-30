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
import { GoBack } from "../ui/GoBack";
import { PaymentMethodsDetails } from "./PaymentMethodsDetails";
import { HeaderModal } from "../ui/HeaderModal";

import { Description, Paragraph, Title, Label } from "../typography";
import { AppLogo } from "@/components/ui/AppLogo";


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
            <ActionsheetBackdrop  />
            <ActionsheetContent zIndex={999} >
                
            <HeaderModal
            title="Comprovante"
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
                <Download size={20} color={Colors.gray700} />
                </Pressable>
            }
            />


                <ActionsheetItem>
                    <VStack  gap="$4" w="$full" >
                       

                        <VStack gap="$4" >

                            <HStack gap="$2" alignItems="center">
                               
                            <AppLogo color="#4ade80" iconWidth={30} iconHeight={30} wordmarkWidth={90} wordmarkHeight={30} />

                            </HStack>

                            <VStack>
                                <Title>
                                    Sua mensagem foi enviada para{" "}
                                    {contact?.name}!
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

                        <VStack gap="$4"  >
                            <Label>
                                Informações do Serviço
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
                                            <Description >
                                              {item.name} :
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
                            <Divider  />

                            <VStack gap="$4">
                                <Label>
                                    ID da transação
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