import React, { useState, useCallback, useMemo } from "react";
import { StyleSheet } from "react-native";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useNotifications } from "@/hooks/NotificationHook";
import { useRouter } from "expo-router";
import {
  Text,
  VStack,
  HStack,
  Spinner,
  FlatList,
  Box,
  Divider,
  Pressable as GPressable,
  Icon,
} from "@/gluestackComponents";
import { findTransactions } from "@/connection/transactions/TransactionConnection";
import { useTranslation } from "react-i18next";

import {
  TransactionCard,
  TransactionCardSkeleton,
  EmptyTransactions,
} from "@/components/transactions";
import { BaseContainer } from "@/components/ui/BaseContainer";
import { useBalance } from "@/providers/BalanceProvider";
import { formatCurrency } from "@/utils/formatters";

import { Title, Heading, Tag } from "@/components/typography";

import Available from "@/assets/icons/appIcons/available.svg";
import ToReceive from "@/assets/icons/appIcons/toReceive.svg";
import Mediation from "@/assets/icons/appIcons/mediation.svg";
import Processing from "@/assets/icons/appIcons/processing.svg";

import Withdraw from "@/assets/icons/appIcons/withdraw.svg";
import Card from "@/assets/icons/appIcons/card.svg";
import Donation from "@/assets/icons/appIcons/donation.svg";

import { MiniButton } from "@/components/ui/MiniButton";
import { Bell, Eye, EyeOff } from "lucide-react-native";

const MainTitle = React.memo(
  ({
    onPressNotifications,
    notificationsCount,
    isBalanceVisible,
    onToggleBalance,
  }: {
    onPressNotifications: () => void;
    notificationsCount: number;
    isBalanceVisible: boolean;
    onToggleBalance: () => void;
  }) => {
    const { t } = useTranslation();

    return (
      <HStack justifyContent="space-between" alignItems="center" zIndex={3}>
        <HStack alignItems="center" gap="$2">
          <Heading size="2xl">{t("wallet.title")}</Heading>
        </HStack>

        <HStack gap="$4" mr={6} alignItems="center">
          <GPressable onPress={onToggleBalance} hitSlop={10} pr="$3">
            <Icon as={isBalanceVisible ? Eye : EyeOff} size="xl" color="$text800" />
          </GPressable>

          <GPressable onPress={onPressNotifications} pr="$1.5">
            <Box position="relative">
              <Icon as={Bell} size="xl" color="$text800" />
              {notificationsCount > 0 && (
                <Box
                  position="absolute"
                  top={-6}
                  right={-6}
                  backgroundColor="$bluePrimary"
                  borderRadius={9999}
                  h={18}
                  w={18}
                  justifyContent="center"
                  alignItems="center"
                  zIndex={999}
                >
                  <Tag color="$background0" size="2xs">
                    {notificationsCount > 9 ? "9+" : notificationsCount}
                  </Tag>
                </Box>
              )}
            </Box>
          </GPressable>
        </HStack>
      </HStack>
    );
  }
);
MainTitle.displayName = "MainTitle";

const SaldoContainer = React.memo(
  ({
    isBalanceVisible,
    formattedTotalBalance,
    formattedCategoryBalance,
    categoryTitle,
    onWithdraw,
    onCards,
    onDonate,
  }: any) => {
    const { t } = useTranslation();
    return (
      <VStack w="$full" alignItems="center">
        <HStack width="$full" alignItems="flex-start" justifyContent="space-between" gap="$4">
          {/* Bloco de Saldo */}
          <VStack
            paddingVertical="$2"
            borderRadius={16}
            w="37%"
            minWidth={120}
            alignItems="flex-start"
            bg="$background0"
            mr="$2"
          >
            <Tag size="xs">{t("wallet.totalBalance")}</Tag>
            <Title>{isBalanceVisible ? formattedTotalBalance : "****"}</Title>

            <Divider mt="$1" mb="$1.5" />

            <HStack gap="$1" alignItems="center">
              <Tag color="$bluePrimary" size="sm">
                {isBalanceVisible ? formattedCategoryBalance : "****"}
              </Tag>
              <Tag>{categoryTitle}</Tag>
            </HStack>
          </VStack>

          <HStack flex={1} justifyContent="flex-end" gap="$6" mt="$3">
            <MiniButton
              title={t("wallet.withdraw")}
              icon={<Withdraw width={22} height={22} />}
              onPress={onWithdraw}
            />

            <MiniButton
              title={t("wallet.cards")}
              icon={<Card width={18} height={18} />}
              onPress={onCards}
            />

            <MiniButton
              title={t("wallet.donate")}
              icon={<Donation width={18} height={18} />}
              onPress={onDonate}
            />
          </HStack>
        </HStack>
      </VStack>
    );
  }
);
SaldoContainer.displayName = "SaldoContainer";

/**
 * TabButton: recebe o componente do ícone (SVG) e renderiza via <Icon as={...}/>
 * para aplicar cor via tokens ($text700 / $bluePrimary) e respeitar light/dark.
 */
const TabButton = React.memo(
  ({
    title,
    IconCmp,
    isActive,
    onPress,
    tabKey,
  }: {
    title: string;
    IconCmp: any; // componente SVG
    isActive: boolean;
    onPress: (tabKey: string) => void;
    tabKey: string;
  }) => {
    return (
      <GPressable onPress={() => onPress(tabKey)} style={styles.tabButton}>
        <VStack alignItems="center" space="xs">
          <Box
            width={44}
            height={44}
            borderRadius={22}
            alignItems="center"
            justifyContent="center"
            bg={isActive ? "$primaryLight" : "$background100"}
          >
            <Icon
              as={IconCmp}
              size="xl"
              color={isActive ? "$bluePrimary" : "$text700"}
            />
          </Box>

          <Tag
            fontSize={11}
            fontFamily={isActive ? "$Inter_600SemiBold" : "$Inter_300Light"}
            color={isActive ? "$bluePrimary" : "$text700"}
          >
            {title}
          </Tag>
        </VStack>
      </GPressable>
    );
  }
);
TabButton.displayName = "TabButton";

export default function WalletScreen() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const { balance } = useBalance();
  const [isBalanceVisible, setIsBalanceVisible] = useState(true);
  const router = useRouter();
  const { t } = useTranslation();
  const { notificationsCount } = useNotifications();

  const balanceByCategory = useMemo(
    () => ({
      all: balance || 0,
      receipt: 0,
      refunds: 0,
      payments: 0,
      processing: 0,
    }),
    [balance]
  );

  const getTotalBalance = useCallback(() => {
    return Object.values(balanceByCategory).reduce((total, value) => total + value, 0);
  }, [balanceByCategory]);

  const formattedTotalBalance = useMemo(
    () => formatCurrency(getTotalBalance() / 100),
    [getTotalBalance]
  );

  const formattedCategoryBalance = useMemo(
    () =>
      formatCurrency(
        balanceByCategory[activeTab as keyof typeof balanceByCategory] / 100
      ),
    [activeTab, balanceByCategory]
  );

  const getCategoryTitle = useCallback(
    (tab: string) => {
      const titles: { [key: string]: string } = {
        all: t("wallet.available"),
        receipt: t("wallet.toReceive"),
        refunds: t("wallet.linked"),
        payments: t("wallet.mediation"),
        processing: t("wallet.processing"),
      };
      return titles[tab] || t("wallet.available");
    },
    [t]
  );

  const {
    data: queryTransactions,
    fetchNextPage: fetchNextTransactions,
    isLoading,
  } = useInfiniteQuery({
    queryKey: ["transactions", searchQuery, activeTab],
    queryFn: ({ pageParam = 0 }) => {
      const availabilityMapping: { [key: string]: string } = {
        all: "all",
        available: "available",
        toReceipt: "waiting",
        pending: "pending",
        mediation: "analysis",
        processing: "processing",
      };
      return findTransactions(pageParam, searchQuery, availabilityMapping[activeTab]);
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage) => lastPage?.nextPage ?? undefined,
    staleTime: 1000 * 60 * 5,
  });

  const transactions = useMemo(
    () => queryTransactions?.pages?.flatMap((page) => page?.transactions ?? []) ?? [],
    [queryTransactions]
  );

  const hasMore =
    queryTransactions?.pages?.[queryTransactions.pages.length - 1]?.nextPage != null;

  const fetchMoreTransactions = useCallback(async () => {
    if (!hasMore || isLoading) return;
    await fetchNextTransactions();
  }, [hasMore, isLoading, fetchNextTransactions]);

  const handleTabPress = useCallback((tab: string) => {
    setActiveTab(tab);
  }, []);

  const handleClearFilters = useCallback(() => {
    setSearchQuery("");
    setActiveTab("all");
  }, []);

  const tabsConfig = useMemo(
    () => [
      { key: "all",        title: t("wallet.all"),        IconCmp: Available  },
      { key: "available",  title: t("wallet.available"),  IconCmp: Available  },
      { key: "toReceipt",  title: t("wallet.toReceive"),  IconCmp: ToReceive  },
      { key: "mediation",  title: t("wallet.mediation"),  IconCmp: Mediation  },
      { key: "processing", title: t("wallet.processing"), IconCmp: Processing },
    ],
    [t]
  );

  return (
    <BaseContainer disableBottomSafePadding>
      <MainTitle
        onPressNotifications={() => router.push("/notifications")}
        notificationsCount={notificationsCount}
        isBalanceVisible={isBalanceVisible}
        onToggleBalance={() => setIsBalanceVisible((v) => !v)}
      />

      <VStack
        borderWidth={1}
        bg="$background0"
        borderColor="$border200"
        elevation={0}
        borderRadius={20}
        mt="$6"
      >
        <HStack alignItems="center" p="$4">
          <SaldoContainer
            isBalanceVisible={isBalanceVisible}
            formattedTotalBalance={formattedTotalBalance}
            formattedCategoryBalance={formattedCategoryBalance}
            categoryTitle={getCategoryTitle(activeTab)}
            onWithdraw={() => router.push("/(wallet)/(withdraw)")}
            onCards={() => router.push("/(wallet)/(card)/cards")}
            onDonate={() => router.push("/(wallet)/(donation)/list")}
          />
        </HStack>

        <Divider />

        <HStack alignItems="center" mt="$2" mb="$2" p="$2">
          <HStack justifyContent="space-between" gap="$1" width="$full">
            {tabsConfig.map(({ key, title, IconCmp }) => (
              <TabButton
                key={key}
                title={title}
                IconCmp={IconCmp}
                isActive={activeTab === key}
                onPress={handleTabPress}
                tabKey={key}
              />
            ))}
          </HStack>
        </HStack>
      </VStack>

      <VStack flex={1}>
        <HStack w="$full" alignItems="center" justifyContent="space-between" mt={24} mb={2}>
          <Title>{t("wallet.transactions")}</Title>
          <GPressable
            onPress={() => router.push("/(wallet)/extract")}
            bg="$background100"
            style={styles.pillButton}
          >
            <Tag px="$1">{t("wallet.viewAll")}</Tag>
          </GPressable>
        </HStack>

        {isLoading && transactions.length === 0 ? (
          <VStack flex={1} mt="$4">
            {[1, 2, 3].map((index) => (
              <TransactionCardSkeleton key={index} />
            ))}
          </VStack>
        ) : transactions.length === 0 ? (
          <EmptyTransactions showClearFilters={!!searchQuery} onClearFilters={handleClearFilters} />
        ) : (
          <FlatList
            data={transactions}
            keyExtractor={(item: any) => item.id.toString()}
            renderItem={({ item }: { item: any }) => <TransactionCard transaction={item} />}
            onEndReached={fetchMoreTransactions}
            onEndReachedThreshold={0.5}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 20 }}
            ListFooterComponent={isLoading ? <Spinner size="small" /> : null}
          />
        )}
      </VStack>
    </BaseContainer>
  );
}

const styles = StyleSheet.create({
  pillButton: {
    alignItems: "center",
    justifyContent: "center",
    padding: 6,
    borderRadius: 16,
  },
  tabButton: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 0,
    flex: 1,
  },
});
