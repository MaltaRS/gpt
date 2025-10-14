import React from "react";
import { TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { Text, VStack, HStack, Box, useToken } from "@/gluestackComponents";
import { formatCurrency } from "@/utils/formatters";
import { useDateFormatters } from "@/utils/dateFormat";
import { ProfileName,Label, SubTitle, Paragraph, Tag as TextTag, Title, Text as GText, Description } from "@/components/typography";

import { getTransactionCategory } from "./transactionUtils";
import { useTranslation } from "react-i18next";
import { IconBox } from "../ui";

export interface Transaction {
  id: string;
  type: "PAYMENT" | "REFUND" | "DEPOSIT";
  amount: number; // em centavos
  description?: string;
  destinationName?: string;
  intention?: string;
  createdAt: string; // ISO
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
  maxDescriptionWidth = 240,
}: TransactionCardProps) => {
  const router = useRouter();
  const { t } = useTranslation();
  const { getRelativeTime } = useDateFormatters();
  const ColoredIcon = () => (tintLucide(category.icon, iconHex) as any);
  

  if (!transaction) return null;

  const isNegative = transaction.type !== "DEPOSIT";
  const formattedAmount = formatCurrency(Math.abs((transaction.amount ?? 0) / 100));

  const category = getTransactionCategory(transaction);

  // --- cor única para TODOS os Lucide daqui ---
  // Troque o token abaixo para mudar a “cor única” global do componente:
  const ICON_COLOR_TOKEN = 'iconColor' as const; // ex.: "primaryDefault", "text700", etc.
  const iconHex = useToken("colors", ICON_COLOR_TOKEN);

  // Clona o ícone (Lucide) e injeta a cor/size se necessário
  const tintLucide = (node: React.ReactNode, colorHex: string) =>
    React.isValidElement(node)
      ? React.cloneElement(node as React.ReactElement, {
          color: colorHex,           // Lucide usa `color` como stroke
          stroke: colorHex,          // reforço para componentes que olham `stroke`
          // opcional: force size
          // size: (node as any).props?.size ?? 18,
          // width: (node as any).props?.width ?? 18,
          // height: (node as any).props?.height ?? 18,
        })
      : node;

  const bgTokenName =
    typeof category.backgroundColor === "string" &&
    category.backgroundColor.startsWith("$")
      ? (category.backgroundColor.slice(1) as any)
      : undefined;

  const fallbackBgHex  = useToken("colors", "background100");
  const bgHexFromToken = useToken("colors", (bgTokenName ?? "background100") as any);
  const shadowColorHex = bgTokenName ? bgHexFromToken : (category.backgroundColor || fallbackBgHex);

  const handlePress = () => {
    if (onPress) onPress(transaction);
    else router.push(`/(wallet)/${transaction.id}`);
  };

  const getTransactionTitle = () => {
    const name = transaction.destinationName || "";
    if (transaction.intention === "CHAT_APRESENTATION") {
      if (transaction.type === "PAYMENT") return t("transactionCard.sendTo", { name });
      if ((transaction.description || "").toLowerCase() === t("transactionCard.descriptions.messageReceived").toLowerCase())
        return t("transactionCard.receiveFrom", { name });
      if ((transaction.description || "").toLowerCase() === t("transactionCard.descriptions.automaticDeposit").toLowerCase())
        return t("transactionCard.provisionedBalance");
      return t("transactionCard.receivedFrom", { name });
    }
    return transaction.description || t("transactionCard.transaction");
  };

  return (
    <TouchableOpacity onPress={handlePress}>
      <HStack gap="$4" px="$1" alignItems="center" justifyContent="space-between">
             
        <IconBox icon={ColoredIcon} />

        <HStack
          borderBottomWidth={1}
          borderColor="$border200"
          py="$4"
          alignItems="center"
          width="87%"
          justifyContent="space-between"
        >
          <HStack justifyContent="space-between" alignItems="center">
            <VStack>
              <HStack alignItems="center" gap="$1">
                <Label 
                  maxWidth={maxDescriptionWidth}
                  numberOfLines={1}
                  
                >
                  {getTransactionTitle()}
                </Label>
              </HStack>

              <GText
                role="subTitle"
                maxWidth={maxDescriptionWidth}
                size="sm"
                numberOfLines={1}
                
              >
                {transaction.description || t("transactionCard.transaction")}
              </GText>
            </VStack>
          </HStack>

          <VStack alignItems="flex-end">
            <Text
              fontFamily="$Inter_500Medium"
              size="sm"
              color={isNegative ? "$negative" : "$textPrimary"}
            >
              {isNegative ? `- ${formattedAmount}` : `+ ${formattedAmount}`}
            </Text>
            <GText size="xs">
              {showRelativeTime ? getRelativeTime(transaction.createdAt) : transaction.createdAt}
            </GText>
          </VStack>
        </HStack>
      </HStack>
    </TouchableOpacity>
  );
};
