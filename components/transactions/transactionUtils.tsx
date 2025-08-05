import React from "react";
import { Ionicons } from "@expo/vector-icons";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { FontAwesome5 } from "@expo/vector-icons";
import { MaterialIcons } from "@expo/vector-icons";
import { SimpleLineIcons } from "@expo/vector-icons";
import { Colors } from "@/constants/Colors";
import { Transaction } from "./TransactionCard";

import Payment from "@/assets/icons/appIcons/payment.svg";
import Receipt from "@/assets/icons/appIcons/receipt.svg"; 
import All from "@/assets/icons/appIcons/all.svg"; 
import Refund from "@/assets/icons/appIcons/refund.svg";
import Withdrawal from "@/assets/icons/appIcons/withdrwal.svg";
import Mediation from "@/assets/icons/appIcons/mediation.svg";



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
               <Payment width={23} height={23} color="#fff" />
            ),
            backgroundColor: '#f3f3f3',
        },
        refund: {
            icon: (
                <Receipt width={23} height={23} />
            ),
            backgroundColor: "#FA8C16",
        },
        chat: {
            icon: (
             <All width={23} height={23} color="#fff" />
            ),
            backgroundColor: "#13C2C2",
        },
        receipt: {
            icon: (
             <Mediation width={23} height={23} color="#fff" />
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