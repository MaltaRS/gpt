import React from "react";
import { TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { Text, VStack, HStack, Box, useToken } from "@/gluestackComponents";
import { formatCurrency } from "@/utils/formatters";
import { useDateFormatters } from "@/utils/dateFormat";
import { getTransactionCategory } from "./transactionUtils";
import { useTranslation } from "react-i18next";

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
  maxDescriptionWidth = 200,
}: TransactionCardProps) => {
  const router = useRouter();
  const { t } = useTranslation();
  const { getRelativeTime } = useDateFormatters();

  if (!transaction) return null;

  const isNegative = transaction.type !== "DEPOSIT";
  const formattedAmount = formatCurrency(Math.abs((transaction.amount ?? 0) / 100));

  const category = getTransactionCategory(transaction);

  // --- cor única para TODOS os Lucide daqui ---
  // Troque o token abaixo para mudar a “cor única” global do componente:
  const ICON_COLOR_TOKEN = "text700" as const; // ex.: "primaryDefault", "text700", etc.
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
        <Box
          width={36}
          height={36}
          borderRadius={18}
          alignItems="center"
          justifyContent="center"
          bg="$background100" 
          style={{
            shadowColor: shadowColorHex,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.3,
            shadowRadius: 3,
            elevation: 0,
          }}
        >
          {tintLucide(category.icon, iconHex)}
        </Box>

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
                <Text
                  maxWidth={maxDescriptionWidth}
                  size="sm"
                  lineHeight="$xs"
                  fontFamily="$Inter_500Medium"
                  color="$text900"
                  numberOfLines={1}
                >
                  {getTransactionTitle()}
                </Text>
              </HStack>

              <Text
                maxWidth={maxDescriptionWidth}
                fontSize="$xs"
                color="$text500"
                lineHeight="$xs"
                fontFamily="$Inter_400Regular"
                numberOfLines={1}
              >
                {transaction.description || t("transactionCard.transaction")}
              </Text>
            </VStack>
          </HStack>

          <VStack alignItems="flex-end">
            <Text
              fontFamily="$Inter_500Medium"
              size="sm"
              color={isNegative ? "$negative" : "$text900"}
            >
              {isNegative ? `- ${formattedAmount}` : `+ ${formattedAmount}`}
            </Text>
            <Text size="2xs" color="$text500" fontFamily="$Inter_400Regular">
              {showRelativeTime ? getRelativeTime(transaction.createdAt) : transaction.createdAt}
            </Text>
          </VStack>
        </HStack>
      </HStack>
    </TouchableOpacity>
  );
};
