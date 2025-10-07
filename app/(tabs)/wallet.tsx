import React, { useState, useCallback, useMemo } from "react";
import { TouchableOpacity, StyleSheet, Pressable } from "react-native";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useNotifications } from "@/hooks/NotificationHook";
import { Feather } from "@expo/vector-icons";
import { Bell } from "lucide-react-native";
import { useRouter } from "expo-router";
import {
  Text,
  useToken,
  VStack,
  HStack,
  Spinner,
  FlatList,
  Box,
  Divider,
} from "@/gluestackComponents";
import { findTransactions } from "@/connection/transactions/TransactionConnection";
import { useTranslation } from "react-i18next";
import { Colors } from "@/constants/Colors";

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
    const text800 = useToken("colors", "text800");   // HEX p/ RN / Lucide
    return (
      <HStack justifyContent="space-between" alignItems="center" zIndex={3}>
        <HStack alignItems="center" gap="$2">
          <Heading size="2xl">{t("wallet.title")}</Heading>
        </HStack>

        <HStack gap="$4" mr={6}>
          <Pressable onPress={onToggleBalance} hitSlop={10} style={{ marginRight: 12 }}>
            <Feather name={isBalanceVisible ? "eye" : "eye-off"} size={22} color={text800} />
          </Pressable>

          <Pressable onPress={onPressNotifications} style={{ paddingRight: 6 }}>
            <Box position="relative">
              <Bell size={24} color={text800} />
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
          </Pressable>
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
    iconColor, // HEX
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
            bg="$background0"                 // <- era $white
            mr="$2"
          >
            <Tag size="xs">{t("wallet.totalBalance")}</Tag>
            <Title>{isBalanceVisible ? formattedTotalBalance : "****"}</Title>

            <Divider marginTop={4} marginBottom={6} />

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
              icon={<Withdraw width={22} height={22} color={iconColor} />}
              onPress={onWithdraw}
            />

            <MiniButton
              title={t("wallet.cards")}
              icon={<Card width={18} height={18} color={iconColor} />}
              onPress={onCards}
            />

            <MiniButton
              title={t("wallet.donate")}
              icon={<Donation width={18} height={18} color={iconColor} />}
              onPress={onDonate}
            />
          </HStack>
        </HStack>
      </VStack>
    );
  }
);
SaldoContainer.displayName = "SaldoContainer";

const TabButton = React.memo(
  ({
    title,
    icon,                 // ReactNode (SVG)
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
    // cores para RN / SVG -> HEX
    const activeBg = useToken("colors", "primaryLight");
    const idleBg = useToken("colors", "background100");
    const activeHex = useToken("colors", "primaryDefault");
    const idleHex = useToken("colors", "text700");

    // clona o SVG e injeta a cor/size
    const coloredIcon =
      icon &&
      React.isValidElement(icon)
        ? React.cloneElement(icon as any, {
            color: isActive ? activeHex : idleHex,
            width: 22,
            height: 22,
          })
        : null;

    return (
      <TouchableOpacity onPress={() => onPress(tabKey)} style={styles.tabButton} activeOpacity={0.7}>
        <VStack alignItems="center" space="xs">
          <Box
            width={44}
            height={44}
            borderRadius={22}
            alignItems="center"
            justifyContent="center"
            // Gluestack aceita token via prop "bg"
            bg={isActive ? "$primaryLight" : "$background100"}
            // se preferir hexa: style={{ backgroundColor: isActive ? activeBg : idleBg }}
          >
            {coloredIcon}
          </Box>

          <Tag
            fontSize={11}
            fontFamily={isActive ? "$Inter_600SemiBold" : "$Inter_300Light"}
            color={isActive ? '$bluePrimary' : "$text700"}
          >
            {title}
          </Tag>
        </VStack>
      </TouchableOpacity>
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

  // HEXs que precisamos em RN / SVG:
  const pillBg = useToken("colors", "background100");
  const tabIconIdle = useToken("colors", "text700"); // para os SVGs do map
  const miniIcon = useToken("colors", "text700");    // para SaldoContainer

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
      { key: "all",        title: t("wallet.all"),        Icon: (p: { color: string }) => <Available  width={23} height={23} {...p} /> },
      { key: "available",  title: t("wallet.available"),  Icon: (p: { color: string }) => <Available  width={23} height={23} {...p} /> },
      { key: "toReceipt",  title: t("wallet.toReceive"),  Icon: (p: { color: string }) => <ToReceive  width={23} height={23} {...p} /> },
      { key: "mediation",  title: t("wallet.mediation"),  Icon: (p: { color: string }) => <Mediation  width={23} height={23} {...p} /> },
      { key: "processing", title: t("wallet.processing"), Icon: (p: { color: string }) => <Processing width={23} height={23} {...p} /> },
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
        borderColor="$border200"  // <- border token
        elevation={0}
        borderRadius={20}
        marginTop="$6"
      >
        <HStack alignItems="center" padding="$4">
          <SaldoContainer
            isBalanceVisible={isBalanceVisible}
            formattedTotalBalance={formattedTotalBalance}
            formattedCategoryBalance={formattedCategoryBalance}
            categoryTitle={getCategoryTitle(activeTab)}
            onWithdraw={() => router.push("/(wallet)/(withdraw)")}
            onCards={() => router.push("/(wallet)/(card)/cards")}
            onDonate={() => router.push("/(wallet)/(donation)/list")}
            iconColor={miniIcon}   // HEX calculado
          />
        </HStack>

        <Divider />

        <HStack alignItems="center" mt="$2" mb="$2" padding="$2">
          <HStack justifyContent="space-between" gap="$1" width="$full">
            {tabsConfig.map(({ key, title, Icon }) => (
              <TabButton
                key={key}
                title={title}
                icon={<Icon color={tabIconIdle} />} // passamos HEX, TabButton sobrescreve conforme ativo
                isActive={activeTab === key}
                onPress={handleTabPress}
                tabKey={key}
              />
            ))}
          </HStack>
        </HStack>
      </VStack>

      <VStack flex={1}>
        <HStack w="$full" alignItems="center" justifyContent="space-between" marginTop={24} marginBottom={2}>
          <Title>{t("wallet.transactions")}</Title>
          <TouchableOpacity
            onPress={() => router.push("/(wallet)/extract")}
            style={[styles.pillButton, { backgroundColor: pillBg }]} // RN precisa HEX
            activeOpacity={0.8}
          >
            <Tag px="$1">{t("wallet.viewAll")}</Tag>
          </TouchableOpacity>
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
