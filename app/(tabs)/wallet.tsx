import React, { useState } from "react";
import { View, TouchableOpacity, StyleSheet, ScrollView, Pressable } from "react-native";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useNotifications } from "@/hooks/NotificationHook";
import { Feather } from "@expo/vector-icons";
import { Bell } from "lucide-react-native";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { useRouter } from "expo-router";
import {
  Text,
  VStack,
  HStack,
  Spinner,
  FlatList,
  Box,
  Divider,
} from "@/gluestackComponents";

import { Colors } from "@/constants/Colors";
import { findTransactions } from "@/connection/transactions/TransactionConnection";
import { useTranslation } from "react-i18next";
import LogoDimber from "@/assets/icons/LogoDimber.svg";
import IconLogoDimber from "@/assets/icons/IconLogoDimber.svg";
import {
  TransactionCard,
  TransactionCardSkeleton,
  EmptyTransactions,
} from "@/components/transactions";
import { BaseContainer } from "@/components/BaseContainer";
import { useBalance } from "@/providers/BalanceProvider";
import { formatCurrency } from "@/utils/formatters";

export default function HistoricBalanceScreen() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPeriod, setSelectedPeriod] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState("all");
  const { balance } = useBalance();
  const [isBalanceVisible, setIsBalanceVisible] = useState(true);
  const router = useRouter();

  // Simulando saldos específicos para cada categoria
  const balanceByCategory = {
    all: balance || 0,
    receipt: 15000,
    refunds: 5000,
    payments: 2500,
    processing: 1200,
  };

  // Função para calcular o saldo total
  const getTotalBalance = () => {
    return Object.values(balanceByCategory).reduce((total, value) => total + value, 0);
  };

  const formattedTotalBalance = formatCurrency(getTotalBalance() / 100);
  const formattedCategoryBalance = formatCurrency(
    balanceByCategory[activeTab as keyof typeof balanceByCategory] / 100
  );

  const { notificationsCount } = useNotifications();

  const getCategoryTitle = (tab: string) => {
    switch (tab) {
      case "all": return "Disponível";
      case "receipt": return "A receber";
      case "refunds": return "Vinculado";
      case "payments": return "Em mediação";
      case "processing": return "Processando";
      default: return "Disponível";
    }
  };

  const {
    data: queryTransactions,
    fetchNextPage: fetchNextTransactions,
    isLoading,
  } = useInfiniteQuery({
    queryKey: ["transactions", searchQuery, selectedPeriod, activeTab],
    queryFn: ({ pageParam }) => {
      let availabilityFilter: string | undefined;
      switch (activeTab) {
        case "all": availabilityFilter = "available"; break;
        case "receipt": availabilityFilter = "waiting"; break;
        case "refunds": availabilityFilter = "pending"; break;
        case "payments": availabilityFilter = "analysis"; break;
        case "processing": availabilityFilter = "processing"; break;
        default: availabilityFilter = undefined;
      }
      return findTransactions(pageParam, searchQuery, availabilityFilter);
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage) =>
      lastPage?.nextPage !== null ? lastPage.nextPage : undefined,
    staleTime: 1000 * 60 * 5,
  });

  const transactions =
    queryTransactions?.pages
      ?.filter((page) => page && page.transactions)
      .flatMap((page) => page.transactions) ?? [];

  const hasMore =
    queryTransactions?.pages?.[queryTransactions.pages.length - 1]?.nextPage !== null;

  const fetchMoreTransactions = async () => {
    if (!hasMore || isLoading) return;
    await fetchNextTransactions();
  };
    
  const filteredTransactions = transactions;

  // ----------- Componentes internos -----------

  type MainTitleProps = {
    title?: string;
    onPressNotifications: () => void;
    onPressSearch?: () => void;
    notificationsCount: number;
    hide?: boolean;
    logo?: React.ReactNode;
    iconLogo?: React.ReactNode;
  };

  const MainTitle = ({
    title,
    logo,
    iconLogo,
    onPressNotifications,
    notificationsCount,
    hide,
  }: MainTitleProps) => {
    return (
      <HStack
        mb="$2"
        justifyContent="space-between"
        alignItems="flex-end"
        zIndex={3}
        marginBottom={25}
      >
        <HStack alignItems="flex-end" gap="$2">
          <HStack alignItems="flex-end" gap="6">
            <View style={{ marginBottom: -1 }}>
              {typeof iconLogo === "string" ? (
                <Text>{iconLogo}</Text>
              ) : (
                iconLogo
              )}
            </View>
            {typeof logo === "string" ? <Text>{logo}</Text> : logo}
          </HStack>
          {title && (
            <Text
              fontSize={26}
              fontFamily="$Inter_700Bold"
              color={!hide ? "$gray800" : "#00000000"}
            >
              {title}
            </Text>
          )}
        </HStack>
        <HStack gap="$4">
          <Pressable onPress={() => setIsBalanceVisible((prev) => !prev)}>
            <Feather name={isBalanceVisible ? "eye" : "eye-off"} size={24} color="black" />
          </Pressable>
          <Pressable onPress={onPressNotifications} pr={6}>
            <Box position="relative">
              <Bell size={24} color="black" />
              {notificationsCount > 0 && (
                <Box
                  position="absolute"
                  top={-6}
                  right={-6}
                  backgroundColor="$primaryDefault"
                  borderRadius={9999}
                  h={18}
                  w={18}
                  justifyContent="center"
                  alignItems="center"
                  zIndex={999}
                >
                  <Text color="white" fontSize={10} fontWeight="$bold">
                    {notificationsCount > 9 ? "9+" : notificationsCount}
                  </Text>
                </Box>
              )}
            </Box>
          </Pressable>
        </HStack>
      </HStack>
    );
  };

  const SaldoContainer = () => {
    return (
      <VStack w="$full" alignItems="center" >
        <HStack gap="$4" width="$full" alignItems="center" justifyContent="space-between">
          <VStack paddingVertical="$2" borderRadius={16} w="$33%">
            <Text size="xs" lineHeight={20} fontFamily="$Inter_400Regular">
              Saldo total
            </Text>
            <Text size="xl" lineHeight={24} fontFamily="$Inter_600SemiBold">
              {isBalanceVisible ? formattedTotalBalance : "****"}
            </Text>
            <Divider marginTop={2} marginBottom={4} />
            <HStack gap="$1"  alignItems="center">
              <Text style={[styles.balanceAmount, styles.categoryBalance]} lineHeight={14}>
                {isBalanceVisible ? formattedCategoryBalance : "****"}
              </Text>
              <Text size="2xs" lineHeight={14} color="$gray500" fontFamily="$Inter_400Regular">
                {getCategoryTitle(activeTab)}
              </Text>
            </HStack>
          </VStack>
          <HStack justifyContent="space-between" gap="$4">
            {/* Botão SACAR */}
            <Pressable onPress={() => router.push("/(wallet)/(withdraw)")}>
              <VStack
                width={62}
                height={62}
                elevation={1}
                backgroundColor={Colors.primaryDefault}
                alignItems="center"
                justifyContent="center"
                borderRadius={31}
              >
                <Feather name="dollar-sign" size={17} color={Colors.white} />
                <Text fontSize={11} mt={3} color="$white" fontFamily="$Inter_400Regular">Sacar</Text>
              </VStack>
            </Pressable>
            {/* Botão CARTÕES */}
            <Pressable onPress={() => router.push("/(wallet)/(card)/cards")}>
              <VStack
                width={62}
                height={62}
                elevation={1}
                backgroundColor={Colors.primaryDefault}
                alignItems="center"
                justifyContent="center"
                borderRadius={31}
              >
                <Feather name="credit-card" size={17} color={Colors.white} />
                <Text fontSize={11} mt={3} color="$white" fontFamily="$Inter_400Regular">Cartões</Text>
              </VStack>
            </Pressable>
            {/* Botão DOAR */}
            <Pressable onPress={() => router.push("/(wallet)/(donation)/list")}>
              <VStack
                width={62}
                height={62}
                backgroundColor={Colors.primaryDefault}
                elevation={1}
                alignItems="center"
                justifyContent="center"
                borderRadius={31}
              >
                <Feather name="heart" size={17} color={Colors.white} />
                <Text fontSize={11} mt={3} color="$white" fontFamily="$Inter_400Regular">Doar</Text>
              </VStack>
            </Pressable>
          </HStack>
        </HStack>
      </VStack>
    );
  };

  const TabButton = ({
    title,
    icon,
    isActive,
    onPress,
    tabKey,
  }: {
    title: string;
    icon: React.ReactNode;
    isActive: boolean;
    onPress: (tabKey: string) => void;
    tabKey: string;
  }) => {
    return (
      <TouchableOpacity
        onPress={() => onPress(tabKey)}
        style={[styles.tabButton, isActive && styles.activeTabButton]}
        activeOpacity={0.7}
      >
        <VStack alignItems="center" space="xs">
          <Box
            elevation={isActive ? 0 : 1}
            width={44}
            height={44}
            borderRadius={22}
            alignItems="center"
            justifyContent="center"
            backgroundColor={isActive ? "#00A8FF20" : "$gray100"}
          >
            {icon}
          </Box>
          <Text
            fontSize={11}
            fontFamily={isActive ? "$Inter_600SemiBold" : "$Inter_400Regular"}
            color={isActive ? "#00A8FF" : Colors.gray500}
          >
            {title}
          </Text>
        </VStack>
      </TouchableOpacity>
    );
  };
  const { t } = useTranslation(); 
  const TabsContainer = () => {
    const handleTabPress = (tab: string) => {
      setActiveTab(tab);
    };

    return (
      <HStack justifyContent="space-between" gap="$4" width="$full">
        <TabButton
          title="Disponível"
          icon={
            <Feather
              name="check-circle"
              size={17}
              color={activeTab === "all" ? "#00A8FF" : Colors.gray500}
            />
          }
          isActive={activeTab === "all"}
          onPress={handleTabPress}
          tabKey="all"
        />
        <TabButton
          title="A receber"
          icon={
            <FontAwesome6
              name="money-bill-trend-up"
              size={17}
              color={activeTab === "receipt" ? "#00A8FF" : Colors.gray500}
            />
          }
          isActive={activeTab === "receipt"}
          onPress={handleTabPress}
          tabKey="receipt"
        />
        <TabButton
          title="Vinculado"
          icon={
            <FontAwesome6
              name="money-bills"
              size={17}
              color={activeTab === "refunds" ? "#00A8FF" : Colors.gray500}
            />
          }
          isActive={activeTab === "refunds"}
          onPress={handleTabPress}
          tabKey="refunds"
        />
        <TabButton
          title="Mediação"
          icon={
            <FontAwesome6
              name="money-bill-transfer"
              size={17}
              color={activeTab === "payments" ? "#00A8FF" : Colors.gray500}
            />
          }
          isActive={activeTab === "payments"}
          onPress={handleTabPress}
          tabKey="payments"
        />
        <TabButton
          title="Processando"
          icon={
            <FontAwesome6
              name="money-bill-transfer"
              size={17}
              color={activeTab === "processing" ? "#00A8FF" : Colors.gray500}
            />
          }
          isActive={activeTab === "processing"}
          onPress={handleTabPress}
          tabKey="processing"
        />
      </HStack>
    );
  };

  // --------------- Render -----------------

  return (
    <BaseContainer>
      <MainTitle
        onPressNotifications={() => router.push("/notifications")}
        iconLogo={<IconLogoDimber width={36} height={25} />}
        logo={<LogoDimber width={117} height={28} />}
        notificationsCount={notificationsCount}
      />

      <VStack borderWidth={0.5} bg="$white" borderColor="$gray200" elevation={2} borderRadius={20}>
        <HStack alignItems="center" padding="$4">
          <SaldoContainer />
        </HStack>
        <Divider />
        <HStack alignItems="center" padding="$4">
          <TabsContainer />
        </HStack>
      </VStack>

      <VStack >
        <HStack w="$full" alignItems="center" justifyContent="space-between" marginTop={30}>
          <Text size={16} marginBottom={8} fontFamily="$Inter_600SemiBold" color="#374151">
            Últimas Transações - {getCategoryTitle(activeTab)}
          </Text>
            <TouchableOpacity
                onPress={() => router.push("/(wallet)/extract")}
                style={styles.pillButton}
            >
                <Text
                    px="$1"
                    size="xs"
                    fontFamily="$Inter_400Regular"
                    color="$gray600"
                >
                    {t("wallet.viewAll")}
                </Text>
            </TouchableOpacity>
        </HStack>
        {isLoading && filteredTransactions.length === 0 ? (
          <VStack flex={1} mt="$4">
            {[1, 2, 3].map((index) => (
              <TransactionCardSkeleton key={index} />
            ))}
          </VStack>
        ) : filteredTransactions.length === 0 ? (
          <EmptyTransactions 
            showClearFilters={!!(searchQuery || selectedPeriod)}
            onClearFilters={() => {
              setSearchQuery("");
              setSelectedPeriod(null);
              setActiveTab("all");
            }}
          />
        ) : (
          <FlatList
            data={filteredTransactions}
            keyExtractor={(item: any) => item.id?.toString() || Math.random().toString()}
            renderItem={({ item }: { item: any }) => (
              <TransactionCard transaction={item} />
            )}
            onEndReached={fetchMoreTransactions}
            onEndReachedThreshold={0.5}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 20 }}
            ListFooterComponent={
              isLoading ? (
                <VStack alignItems="center" justifyContent="center" py="$4">
                  <Spinner size="small" />
                </VStack>
              ) : (
                <VStack />
              )
            }
          />
        )}
      </VStack>
    </BaseContainer>
  );
}

// ------------ Styles ------------------

const styles = StyleSheet.create({
  scrollContainer: {
    marginTop: 12,
  },
  tabButton: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 0,
  },
  activeTabButton: {
    borderBottomWidth: 0,
  },
  filterChip: {
    borderRadius: 20,
    borderColor: Colors.gray300,
    borderWidth: 1,
    backgroundColor: "#fff",
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  activeFilterChip: {
    borderColor: "#00A8FF",
    backgroundColor: "#00A8FF10",
  },
  periodOption: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  selectedPeriodOption: {
    backgroundColor: "#00A8FF10",
  },
  itemContainer: {
    alignItems: "center",
    width: "100%",
    justifyContent: "space-between",
    marginTop: 0,
  },
  itemIcon: {
    width: 28,
    height: 28,
  },
  modalBottom: {
    position: "absolute",
    bottom: 0,
    paddingTop: 0,
    width: "100%",
    backgroundColor: "white",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
  },
  modalBody: {
    fontSize: 16,
    margin: 2,
  },
  confirmButton: {
    width: "100%",
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#00A8FF",
    borderRadius: 24,
    marginVertical: 8,
  },
  cancelButton: {
    color: "#00A8FF",
    marginTop: 10,
    textAlign: "center",
    fontFamily: "Inter_500Medium",
    marginBottom: 16,
  },
  balanceCard: {
    backgroundColor: Colors.gray100,
    borderRadius: 12,
    padding: 20,
    marginTop: 12,
  },
  balanceLabel: {
    color: Colors.gray700,
    fontSize: 12,
    opacity: 0.9,
    fontFamily: "Inter_400Regular",
  },
  balanceAmount: {
    color: Colors.gray700,
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  categoryBalance: {
    color: "#00A8FF",
    fontSize: 12,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.gray300,
    marginVertical: 8,
  },
  balanceActions: {
    flexDirection: "row",
    marginTop: 12,
  },
  balanceAction: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 20,
  },
  balanceActionText: {
    color: Colors.gray600,
    marginLeft: 4,
    fontSize: 10,
    opacity: 0.9,
    fontFamily: "Inter_400Regular",
  },
  transactionsTitle: {
    color: Colors.gray700,
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 8,
  },
});
