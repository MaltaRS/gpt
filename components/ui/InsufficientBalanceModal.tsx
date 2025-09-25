import React from "react";
import {
    AlertDialog,
    AlertDialogBackdrop,
    AlertDialogBody,
    AlertDialogContent,
    AlertDialogFooter,
    AlertDialogHeader,
    Button,
    ButtonText,
    HStack,
    Text,
    AlertDialogCloseButton,
} from "@/gluestackComponents";
import { X } from "lucide-react-native";
import { Colors } from "@/constants/Colors";
import { formatCurrency } from "@/utils/formatters";
import { useTranslation } from "react-i18next";

interface InsufficientBalanceModalProps {
    isOpen: boolean;
    onClose: () => void;
    requiredAmount: number;
    availableBalance: number;
}

export const InsufficientBalanceModal = ({
    isOpen,
    onClose,
    requiredAmount,
    availableBalance,
}: InsufficientBalanceModalProps) => {
    const { t } = useTranslation();

    const formattedRequiredAmount = formatCurrency(requiredAmount / 100);
    const formattedAvailableBalance = formatCurrency(availableBalance / 100);

    return (
        <AlertDialog isOpen={isOpen} onClose={onClose}>
            <AlertDialogBackdrop backgroundColor="rgba(0, 0, 0, 0.5)" />
            <AlertDialogContent
                bgColor="$white"
                borderRadius={20}
                shadowColor="$black"
                shadowOffset={{ width: 0, height: 2 }}
                shadowOpacity={0.25}
                shadowRadius={3.84}
                elevation={5}
            >
                <AlertDialogHeader alignItems="center">
                    <HStack
                        alignItems="center"
                        justifyContent="space-between"
                        width="100%"
                    >
                        <Text
                            fontSize={20}
                            fontFamily="$Inter_600SemiBold"
                            color="$gray800"
                        >
                            {t(
                                "donation.insufficientBalance.title",
                                "Saldo Insuficiente",
                            )}
                        </Text>
                        <AlertDialogCloseButton
                            bg="$gray100"
                            borderRadius="$full"
                        >
                            <X size={20} color={Colors.gray800} />
                        </AlertDialogCloseButton>
                    </HStack>
                </AlertDialogHeader>
                <AlertDialogBody mb="$1">
                    <Text
                        textAlign="center"
                        fontSize="$md"
                        color="$gray800"
                        fontFamily="$Inter_400Regular"
                        lineHeight="$sm"
                    >
                        {t(
                            "donation.insufficientBalance.message",
                            "Você não possui saldo suficiente para realizar esta doação. Seu saldo atual é {{balance}} e o valor necessário é {{amount}}.",
                            {
                                balance: formattedAvailableBalance,
                                amount: formattedRequiredAmount,
                            },
                        )}
                    </Text>
                </AlertDialogBody>
                <AlertDialogFooter>
                    <Button
                        bg="$primaryDefault"
                        rounded="$full"
                        onPress={onClose}
                        $pressed={{ bg: "$primary600" }}
                    >
                        <ButtonText
                            textAlign="center"
                            fontFamily="$Inter_600SemiBold"
                            letterSpacing={0.2}
                            fontSize={16}
                        >
                            {t("donation.insufficientBalance.ok", "Understood")}
                        </ButtonText>
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
};
