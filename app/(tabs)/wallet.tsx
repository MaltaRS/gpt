import { View, TouchableOpacity, StyleSheet } from "react-native";
import TitleInfo from "@/components/utils/TitleInfo";
import { useRouter } from "expo-router";
import { useNotifications } from "@/hooks/NotificationHook";
import {
  Text,
  VStack,
  HStack,
  Divider,
  Spinner,
  FlatList,
  Box,
  Pressable,
} from "@/gluestackComponents";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Bell } from "lucide-react-native";
import {
  findTransactions,
  Transaction,
} from "@/connection/transactions/TransactionConnection";

import { Ionicons } from "@expo/vector-icons";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { FontAwesome5 } from "@expo/vector-icons";
import { MaterialIcons } from "@expo/vector-icons";
import { SimpleLineIcons } from "@expo/vector-icons";
import AntDesign from "@expo/vector-icons/AntDesign";
import { Feather } from "@expo/vector-icons";

import IconAddMoney from "@/assets/icons/appIcons/add_money.png";
import IconDonation from "@/assets/icons/appIcons/donation.svg";
import IconCard from "@/assets/icons/appIcons/card.svg";

import { formatCurrency } from "@/utils/formatters";
import { SkeletonBox } from "@/components/utils/SkeletonBox";
import { BaseContainer } from "@/components/BaseContainer";

import { useBalance } from "@/providers/BalanceProvider";
import { Colors } from "@/constants/Colors";

import { useTranslation } from "react-i18next";

const WalletScreen = () => {
  const router = useRouter();
  const { notificationsCount } = useNotifications();
  const { t } = useTranslation();
  const {
    balance,
    isLoading: isBalanceLoading,
    isBalanceHidden,
    toggleBalanceVisibility,
  } = useBalance();

  const {
    data: queryTransactions,
    fetchNextPage: fetchNextTransactions,
    isLoading,
  } = useInfiniteQuery({
    queryKey: ["transactions"],
    queryFn: ({ pageParam }) => findTransactions(pageParam),
    initialPageParam: 0,
    getNextPageParam: (lastPage) =>
      lastPage?.nextPage !== null ? lastPage.nextPage : undefined,
  });

  const transactions =
    queryTransactions?.pages
      ?.filter((page) => page.transactions)
      .flatMap((page) => page.transactions) ?? [];

  const hasMore =
    queryTransactions?.pages?.[queryTransactions.pages.length - 1]
      ?.nextPage !== null;

  const fetchMoreTransactions = async () => {
    if (!hasMore || isLoading) return;
    await fetchNextTransactions();
  };

  const HeaderInfosWallet = () => {
    const formattedBalance =
      balance !== null ? formatCurrency(balance / 100) : "R$ 0,00";

    return (
      <VStack alignItems="center" justifyContent="center" mt="$6">
        <TouchableOpacity
          onPress={() => router.push("/historicbalance")}
          style={{
            width: 132,
            height: 28,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 30,
            borderWidth: 1,
            borderColor: Colors.gray300,
          }}
        >
          <Text size="xs" fontFamily="Inter_400Regular" color="$gray600">
            {t("wallet.totalBalance")}
          </Text>
        </TouchableOpacity>

        <HStack
          gap="$4"
          mt="$2"
          alignItems="center"
          justifyContent="center"
        >
          <Text
            fontSize="$3xl"
            color="$gray800"
            fontFamily="Inter_700Bold"
            lineHeight={44}
          >
            {isBalanceLoading ? (
              <SkeletonBox width={160} height={54} />
            ) : isBalanceHidden ? (
              "****"
            ) : (
              `${formattedBalance}`
            )}
          </Text>
        </HStack>

        <HStack mb="$4">
          <Text
            fontSize="$xs"
            color="$gray600"
            fontFamily="$Inter_400Regular"
            lineHeight={20}
          >
            {t("wallet.available")}
          </Text>
          <Text
            fontFamily="$Inter_600SemiBold"
            color="$gray700"
            fontSize="$xs"
            lineHeight={20}
            marginLeft={5}
          >
            {isBalanceLoading ? (
              <SkeletonBox width={50} height={18} />
            ) : isBalanceHidden ? (
              "****"
            ) : (
              `${formattedBalance.replaceAll(" ", "")}`
            )}
          </Text>
        </HStack>
      </VStack>
    );
  };

  type MiniButtonProps = {
    name: string;
    iconName: React.ComponentProps<typeof Ionicons>["name"];
    nav: string;
  };

  const MiniButton = ({ name, iconName, nav }: MiniButtonProps) => {
    const router = useRouter();

    return (
      <VStack alignItems="center" justifyContent="center" mb="$4">
        <TouchableOpacity
          style={styles.button}
          onPress={() => router.push(nav)}
        >
          <Ionicons name={iconName} size={28} color={Colors.gray800} />
        </TouchableOpacity>
        <Text
          mt="$1"
          fontFamily="Inter_500Medium"
          size="sm"
          color="$gray800"
        >
          {name}
        </Text>
      </VStack>
    );
  };

  const ContainerMiniButtonsWallet = () => {
    return (
      <HStack
        alignItems="center"
        justifyContent="center"
        gap="50"
      >
        <MiniButton
          name="Sacar"
          iconName="cash-outline"
          nav="/(wallet)/(withdraw)"
        />
        <MiniButton
          name="Cartões"
          iconName="card-outline"
          nav="/(wallet)/(card)/cards"
        />
        <MiniButton
          name="Doar"
          iconName="heart-outline"
          nav="/(wallet)/(donation)/list"
        />
      </HStack>
    );
  };

  const getTransactionCategory = (transaction) => {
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
          <SimpleLineIcons
            name="arrow-down"
            size={18}
            color="#FFFFFF"
          />
        ),
        backgroundColor: "#722ED1",
      },
      income: {
        icon: (
          <SimpleLineIcons
            name="arrow-up"
            size={18}
            color="#FFFFFF"
          />
        ),
        backgroundColor: "#52C41A",
      },
    };

    if (transaction.type === "PAYMENT") {
      return categories.payment;
    } else if (transaction.type === "REFUND") {
      return categories.refund;
    } else if (
      transaction.intention === "CHAT_APRESENTATION"
    ) {
      return categories.chat;
    } else if (
      transaction.description &&
      transaction.description
        .toLowerCase()
        .includes("depósito")
    ) {
      return categories.receipt;
    } else if (
      transaction.description &&
      transaction.description
        .toLowerCase()
        .includes("saque")
    ) {
      return categories.withdrawal;
    } else if (transaction.type !== "DEPOSIT") {
      return categories.expense;
    } else {
      return categories.income;
    }
  };

  const TransactionCard = ({
    transaction,
  }: {
    transaction: Transaction;
  }) => {
    if (!transaction) return null;
    
    const isNegative = transaction.type !== "DEPOSIT";
    const formattedAmount = formatCurrency(
      Math.abs(transaction.amount / 100 || 0)
    );

    const category = getTransactionCategory(transaction);

    return (
      <TouchableOpacity
        onPress={() => router.push("/detailinfomsg")}
      >
        <VStack gap="$4" mr="$1">
          <HStack
            mt="$4"
            alignItems="center"
            width="100%"
            justifyContent="space-between"
          >
            <HStack
              justifyContent="space-between"
              alignItems="center"
            >
              <Box
                width={36}
                height={36}
                borderRadius={18}
                alignItems="center"
                justifyContent="center"
                backgroundColor={
                    category.backgroundColor
                }
                style={{
                  shadowColor:
                    category.backgroundColor,
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.3,
                  shadowRadius: 3,
                  elevation: 3,
                }}
              >
                {category.icon}
              </Box>

              <VStack px="$3">
                <HStack
                  alignItems="center"
                  space="xs"
                >
                  <Text
                    size="md"
                    lineHeight="$xs"
                    fontFamily="$Inter_500Medium"
                    color="$gray700"
                  >
                    {transaction.intention ===
                    "CHAT_APRESENTATION"
                      ? transaction.type ===
                        "PAYMENT"
                        ? "Envio para " +
                          (transaction.destinationName ||
                            "")
                        : transaction.description
                            .toLowerCase() ===
                          "Recebimento de mensagem"
                        ? "Recebimento de" +
                          (transaction.destinationName ||
                            "")
                        : transaction.description
                            .toLowerCase() ===
                          "depósito automático para pagamento"
                        ? "Saldo provisionado"
                        : "Recebido de " +
                          (transaction.destinationName ||
                            "")
                      : transaction.description}
                  </Text>
                </HStack>

                <Text
                  maxWidth={200}
                  size="sm"
                  color="$gray600"
                  lineHeight="$xs"
                  fontFamily="$Inter_400Regular"
                >
                  {transaction.description ||
                    "Transação"}
                </Text>
              </VStack>
            </HStack>

            <VStack alignItems="flex-end">
              <Text
                fontFamily="$Inter_500Medium"
                size="sm"
                color={
                  isNegative ? "$red900" : "$gray800"
                }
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
                {transaction.createdAt} 10 maio
              </Text>
            </VStack>
          </HStack>
          <Divider />
        </VStack>
      </TouchableOpacity>
    );
  };

  const TransactionCardSkeleton = () => {
    return (
      <View>
        <HStack
          style={{
            alignItems: "center",
            width: "100%",
            justifyContent: "space-between",
            marginTop: 20,
          }}
          className="bg-white mr-4"
        >
          <HStack
            style={{
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <SkeletonBox
              width={25}
              height={25}
              style={{ marginRight: 2 }}
            />
            <VStack style={{ marginLeft: 12 }} gap="$2">
              <SkeletonBox width={120} height={20} />
              <SkeletonBox
                width={150}
                height={16}
                style={{ marginTop: 4 }}
              />
            </VStack>
          </HStack>
          <SkeletonBox width={80} height={20} />
        </HStack>
        <Divider />
      </View>
    );
  };
  const ContainerListPayWallet = () => {
    return (
      <VStack style={{ width: "100%", marginTop: 20, flex: 1 }}>
        <HStack
          mb="$4"
          style={{
            width: "100%",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
        
          <TitleInfo  title={t("wallet.lastTransactions")}   style={styles.title}/>

          <TouchableOpacity
            onPress={() => router.push("/(wallet)/extract")}
            style={styles.pillButton}
          >
            <Text px="$1" size="xs" fontFamily="$Inter_400Regular" color="$gray600">
              {t("wallet.viewAll")}
            </Text>
          </TouchableOpacity>
        </HStack>

        <VStack flex={1}>
          {isLoading && transactions.length === 0 ? (
            <VStack flex={1} mt="$4">
              {[1, 2, 3, 4].map((index) => (
                <TransactionCardSkeleton key={index} />
              ))}
            </VStack>
          ) : transactions.length === 0 ? (
            <VStack
              alignItems="center"
              justifyContent="center"
              flex={1}
              mt="$4"
            >
              <Box 
                      width={56} 
                      height={56} 
                      borderRadius={40} 
                      backgroundColor="$gray100"
                      alignItems="center"
                      justifyContent="center"
                  >
                      <Feather name="inbox" size={28} color={Colors.gray500}  />
                  </Box>
                  <VStack alignItems="center" gap="$1" mt="$4">
                      <Text size="md" fontFamily="$Inter_600SemiBold" textAlign="center" color="$gray500">
                          Nenhuma transação encontrada
                      </Text>

                      </VStack>
            </VStack>
          ) : (
            <FlatList
              data={transactions.slice(0, 6)}
              keyExtractor={(item: any) => item.id?.toString() || Math.random().toString()}
              renderItem={({ item }: { item: any }) => <TransactionCard transaction={item} />}
              onEndReached={fetchMoreTransactions}
              onEndReachedThreshold={0.5}
              showsVerticalScrollIndicator={false}
              ListFooterComponent={
                isLoading ? (
                  <VStack alignItems="center" justifyContent="center" py="$4">
                    <Spinner size="small" />
                  </VStack>
                ) : null
              }
            />
          )}
        </VStack>
      </VStack>
    );
  };

  return (
    <BaseContainer>
      <HStack justifyContent="space-between" alignItems="center" zIndex={3}>
        <Text fontSize={26} fontFamily="$Inter_700Bold" color="$gray800">
          {t("wallet.title")}
        </Text>
        <HStack>
          <TouchableOpacity onPress={() => toggleBalanceVisibility()}>
            <Ionicons
              name={isBalanceHidden ? "eye-off-outline" : "eye-outline"}
              size={24}
              style={{ marginRight: 24 }}
              color="$gray900"
            />
          </TouchableOpacity>
          <Pressable style={{ marginRight: 16 }} onPress={() => router.push("/notifications")}>
            <Box position="relative">
              <Bell size={24} color={Colors.gray900} />
              {notificationsCount > 0 && (
                <Box
                  position="absolute"
                  top={-1}
                  right={-2}
                  bgColor="$primaryDefault"
                  borderRadius="$full"
                  h={6}
                  w={6}
                  justifyContent="center"
                  alignItems="center"
                  zIndex={999}
                />
              )}
            </Box>
          </Pressable>
        </HStack>
      </HStack>

      <HeaderInfosWallet />
      <ContainerMiniButtonsWallet />
      <ContainerListPayWallet />
    </BaseContainer>
  );
};

const styles = StyleSheet.create({
  button: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.gray100,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
    color: Colors.gray800,
  },
  pillButton: {
    backgroundColor: Colors.gray100,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignItems: "center",
    justifyContent: "center",
  },
});

export default WalletScreen;

