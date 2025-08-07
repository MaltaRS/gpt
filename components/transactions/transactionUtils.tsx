import React from "react";
import { Ionicons } from "@expo/vector-icons";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { FontAwesome5 } from "@expo/vector-icons";
import { MaterialIcons } from "@expo/vector-icons";
import { SimpleLineIcons } from "@expo/vector-icons";
import { Colors } from "@/constants/Colors";
import { Transaction } from "./TransactionCard";

import Payment from "@/assets/icons/appIcons/payment.svg";
import Positive from "@/assets/icons/appIcons/positive.svg";
import Negative from "@/assets/icons/appIcons/negative.svg";

import Receipt from "@/assets/icons/appIcons/receipt.svg"; 
import All from "@/assets/icons/appIcons/all.svg"; 
import Refund from "@/assets/icons/appIcons/refund.svg";
import Withdrawal from "@/assets/icons/appIcons/withdrwal.svg";
import Mediation from "@/assets/icons/appIcons/mediation.svg";
import Message from "@/assets/icons/appIcons/message.svg";




export interface TransactionCategory {
    icon: React.ReactNode;
    backgroundColor: string;
    gradient?: string[];
}

export const getTransactionCategory = (
    transaction: Transaction,
): TransactionCategory => {
    const categories = {
        // Transações neutras/informativas (cinza claro)
        payment: {
            icon: (
               <Negative width={24} height={24} color={Colors.gray600} />
            ),
            backgroundColor: '#F3F4F6',
        },
        chat: {
            icon: (
             <Positive width={24} height={24} color={Colors.gray600}  />
            ),
            backgroundColor: "#F3F4F6",
        },

        // Transações positivas/entrada (verde)
        receipt: {
            icon: (
             <Positive width={24} height={24} color={Colors.gray500} />
            ),
            backgroundColor: "$gray100",
        },
        income: {
            icon: <Negative width={24} height={24} color={Colors.gray500} />,
            backgroundColor: "$gray100",
        },

        // Transações negativas/saída (vermelho)
        withdrawal: {
            icon: (
                <FontAwesome5
                    name="money-bill-wave"
                    size={16}
                    color="#FFFFFF"
                />
            ),
            backgroundColor: "#EF4444",
        },
        expense: {
            icon: (
                <SimpleLineIcons name="arrow-down" size={18} color="#FFFFFF" />
            ),
            backgroundColor: "#EF4444",
        },

        // Transações de reembolso/devolução (laranja)
        refund: {
            icon: (
                <Receipt width={28} height={28} color="#FFFFFF" />
            ),
            backgroundColor: "#F59E0B",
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