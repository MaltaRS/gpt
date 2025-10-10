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

import { CreditCard, CirclePlus, CircleMinus, CircleOff, BadgeDollarSign} from "lucide-react-native";



import { useToken } from "@/gluestackComponents";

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
               <CircleMinus size={20} color={Colors.gray600} />
            ),
            backgroundColor: '$gray100',
        },
        chat: {
            icon: (
             <CirclePlus width={20} height={20} color={Colors.gray600}  />
            ),
            backgroundColor: "$gray100",
        },

        // Transações positivas/entrada (verde)
        receipt: {
            icon: (
             <CirclePlus width={20} height={20} color={Colors.gray600}  />
            ),
            backgroundColor: "$gray100",
        },
        income: {
            icon: <CreditCard size={20} color={Colors.gray600} />,
            backgroundColor: "$gray100",
        },

        // Transações negativas/saída (vermelho)
        withdrawal: {
            icon: (
                <FontAwesome5
                    name="money-bill-wave"
                    size={16}
                    color="$white"
                />
            ),
            backgroundColor: "$gray100",
        },
        expense: {
            icon: (
                <SimpleLineIcons name="arrow-down" size={18} color="$white" />
            ),
            backgroundColor: "$gray100",
        },

        // Transações de reembolso/devolução (laranja)
        refund: {
            icon: (
                <Receipt width={28} height={28} color="$white" />
            ),
            backgroundColor: "$gray100",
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