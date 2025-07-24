import React from "react";
import { Ionicons } from "@expo/vector-icons";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { FontAwesome5 } from "@expo/vector-icons";
import { MaterialIcons } from "@expo/vector-icons";
import { SimpleLineIcons } from "@expo/vector-icons";
import { Colors } from "@/constants/Colors";
import { Transaction } from "./TransactionCard";

export interface TransactionCategory {
    icon: React.ReactNode;
    backgroundColor: string;
    gradient?: string[];
}

export const getTransactionCategory = (
    transaction: Transaction,
): TransactionCategory => {
    const categories = {
        payment: {
            icon: (
                <Ionicons
                    name="chatbubble-ellipses"
                    size={18}
                    color="#FFFFFF"
                />
            ),
            backgroundColor: Colors.primaryDefault,
        },
        refund: {
            icon: (
                <MaterialIcons
                    name="assignment-return"
                    size={18}
                    color="#FFFFFF"
                />
            ),
            backgroundColor: "#FA8C16",
        },
        chat: {
            icon: (
                <MaterialCommunityIcons
                    name="bank-transfer-out"
                    size={18}
                    color="#FFFFFF"
                />
            ),
            backgroundColor: "#13C2C2",
        },
        receipt: {
            icon: (
                <MaterialCommunityIcons
                    name="bank-transfer-in"
                    size={18}
                    color="#FFFFFF"
                />
            ),
            backgroundColor: "#52C41A",
        },
        withdrawal: {
            icon: (
                <FontAwesome5
                    name="money-bill-wave"
                    size={16}
                    color="#FFFFFF"
                />
            ),
            backgroundColor: "#F5222D",
        },
        expense: {
            icon: (
                <SimpleLineIcons name="arrow-down" size={18} color="#FFFFFF" />
            ),
            backgroundColor: "#722ED1",
        },
        income: {
            icon: <SimpleLineIcons name="arrow-up" size={18} color="#FFFFFF" />,
            backgroundColor: "#52C41A",
        },
    };

    if (transaction.type === "PAYMENT") {
        return categories.payment;
    } else if (transaction.type === "REFUND") {
        return categories.refund;
    } else if (transaction.intention === "CHAT_APRESENTATION") {
        return categories.chat;
    } else if (
        transaction.description &&
        transaction.description.toLowerCase().includes("depósito")
    ) {
        return categories.receipt;
    } else if (
        transaction.description &&
        transaction.description.toLowerCase().includes("saque")
    ) {
        return categories.withdrawal;
    } else if (transaction.type !== "DEPOSIT") {
        return categories.expense;
    } else {
        return categories.income;
    }
};
