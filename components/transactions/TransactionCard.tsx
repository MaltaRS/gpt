import React from "react";
import { TouchableOpacity } from "react-native";

import { useRouter } from "expo-router";
import { Text, VStack, HStack, Box, Divider } from "@/gluestackComponents";

import { formatCurrency } from "@/utils/formatters";
import { getRelativeTime } from "@/utils/dateFormat";

import { getTransactionCategory } from "./transactionUtils";

export interface Transaction {
    id: string;
    type: "PAYMENT" | "REFUND" | "DEPOSIT";
    amount: number;
    description?: string;
    destinationName?: string;
    intention?: string;
    createdAt: string;
}

interface TransactionCardProps {
    transaction: Transaction;
    onPress?: (transaction: Transaction) => void;
    showRelativeTime?: boolean;
    maxDescriptionWidth?: number;
}

export const TransactionCard = ({
    transaction,
    onPress,
    showRelativeTime = true,
    maxDescriptionWidth = 200,
}: TransactionCardProps) => {
    const router = useRouter();

    if (!transaction) return null;

    const isNegative = transaction.type !== "DEPOSIT";
    const formattedAmount = formatCurrency(
        Math.abs(transaction.amount / 100 || 0),
    );

    const category = getTransactionCategory(transaction);

    const handlePress = () => {
        if (onPress) {
            onPress(transaction);
        } else {
            router.push(`/(wallet)/${transaction.id}`);
        }
    };

    const getTransactionTitle = () => {
        if (transaction.intention === "CHAT_APRESENTATION") {
            if (transaction.type === "PAYMENT") {
                return "Envio para " + (transaction.destinationName || "");
            } else if (
                transaction.description?.toLowerCase() ===
                "recebimento de mensagem"
            ) {
                return "Recebimento de " + (transaction.destinationName || "");
            } else if (
                transaction.description?.toLowerCase() ===
                "depósito automático para pagamento"
            ) {
                return "Saldo provisionado";
            } else {
                return "Recebido de " + (transaction.destinationName || "");
            }
        }
        return transaction.description || "Transação";
    };

    return (
        <TouchableOpacity onPress={handlePress}>
            <VStack gap="$4" mr="$1">
                <HStack
                    mt="$4"
                    alignItems="center"
                    width="100%"
                    justifyContent="space-between"
                >
                    <HStack justifyContent="space-between" alignItems="center">
                        <Box
                            width={36}
                            height={36}
                            borderRadius={18}
                            alignItems="center"
                            justifyContent="center"
                            backgroundColor={category.backgroundColor}
                            style={{
                                shadowColor: category.backgroundColor,
                                shadowOffset: { width: 0, height: 2 },
                                shadowOpacity: 0.3,
                                shadowRadius: 3,
                                elevation: 3,
                            }}
                        >
                            {category.icon}
                        </Box>

                        <VStack px="$3">
                            <HStack alignItems="center" space="xs">
                                <Text
                                    maxWidth={maxDescriptionWidth}
                                    size="md"
                                    lineHeight="$xs"
                                    fontFamily="$Inter_500Medium"
                                    color="$gray700"
                                >
                                    {getTransactionTitle()}
                                </Text>
                            </HStack>

                            <Text
                                maxWidth={maxDescriptionWidth}
                                size="sm"
                                color="$gray600"
                                lineHeight="$xs"
                                fontFamily="$Inter_400Regular"
                            >
                                {transaction.description || "Transação"}
                            </Text>
                        </VStack>
                    </HStack>

                    <VStack alignItems="flex-end">
                        <Text
                            fontFamily="$Inter_500Medium"
                            size="sm"
                            color={isNegative ? "$red900" : "$gray800"}
                        >
                            {isNegative
                                ? `- ${formattedAmount}`
                                : `+ ${formattedAmount}`}
                        </Text>
                        <Text
                            size="xs"
                            color="$gray500"
                            fontFamily="$Inter_400Regular"
                        >
                            {showRelativeTime
                                ? getRelativeTime(transaction.createdAt)
                                : transaction.createdAt}
                        </Text>
                    </VStack>
                </HStack>
                <Divider />
            </VStack>
        </TouchableOpacity>
    );
};
