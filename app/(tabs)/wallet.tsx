import React, { useState, useCallback, useMemo } from "react";
import { View, TouchableOpacity, StyleSheet, Pressable } from "react-native";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useNotifications } from "@/hooks/NotificationHook";
import { Feather } from "@expo/vector-icons";
import { Bell } from "lucide-react-native";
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
import { BaseContainer } from "@/components/ui/BaseContainer";
import { useBalance } from "@/providers/BalanceProvider";
import { formatCurrency } from "@/utils/formatters";

import Available from "@/assets/icons/appIcons/available.svg";
import ToReceive from "@/assets/icons/appIcons/toReceive.svg";
import Mediation from "@/assets/icons/appIcons/mediation.svg";
import Held from "@/assets/icons/appIcons/held.svg";
import Processing from "@/assets/icons/appIcons/processing.svg";

import Withdraw from "@/assets/icons/appIcons/withdraw.svg";
import Card from "@/assets/icons/appIcons/card.svg";
import Donation from "@/assets/icons/appIcons/donation.svg";

const MainTitle = React.memo(
    ({
        onPressNotifications,
        notificationsCount,
        iconLogo,
        logo,
        isBalanceVisible,
        onToggleBalance,
    }: {
        onPressNotifications: () => void;
        notificationsCount: number;
        iconLogo: React.ReactNode;
        logo: React.ReactNode;
        isBalanceVisible: boolean;
        onToggleBalance: () => void;
    }) => {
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
                        <View style={{ marginBottom: -1 }}>{iconLogo}</View>
                        {logo}
                    </HStack>
                </HStack>
                <HStack gap="$4" alignItems="center">
                    <Pressable onPress={onToggleBalance} hitSlop={10} mr={12}>
                        <Feather
                            name={isBalanceVisible ? "eye" : "eye-off"}
                            size={22}
                            color={Colors.gray800}
                        />
                    </Pressable>
                    <Pressable onPress={onPressNotifications} pr={6}>
                        <Box position="relative">
                            <Bell size={24} color={Colors.gray800} />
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
                                    <Text
                                        color="$white"
                                        fontSize={10}
                                        fontWeight="$bold"
                                    >
                                        {notificationsCount > 9
                                            ? "9+"
                                            : notificationsCount}
                                    </Text>
                                </Box>
                            )}
                        </Box>
                    </Pressable>
                </HStack>
            </HStack>
        );
    },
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
        return (
            <VStack w="$full" alignItems="center">
                <HStack
                    width="$full"
                    alignItems="flex-start"
                    justifyContent="space-between"
                    gap="$4"
                >
                    {/* Bloco de Saldo */}
                    <VStack
                        paddingVertical="$2"
                        borderRadius={16}
                        w="37%"
                        minWidth={120}
                        alignItems="flex-start"
                        bg="$white"
                        mr="$2"
                    >
                        <Text
                            size="xs"
                            lineHeight={20}
                            fontFamily="$Inter_500Medium"
                            color="$gray500"
                        >
                            Saldo total
                        </Text>
                        <Text
                            size="xl"
                            lineHeight={24}
                            fontFamily="$Inter_600SemiBold"
                            color="$gray800"
                        >
                            {isBalanceVisible ? formattedTotalBalance : "****"}
                        </Text>
                        <Divider marginTop={4} marginBottom={6} />
                        <HStack gap="$1" alignItems="center">
                            <Text
                                style={[
                                    styles.balanceAmount,
                                    styles.categoryBalance,
                                ]}
                                lineHeight={14}
                                color="$primaryDefault"
                            >
                                {isBalanceVisible
                                    ? formattedCategoryBalance
                                    : "****"}
                            </Text>
                            <Text
                                size="xs"
                                lineHeight={13}
                                color="$gray500"
                                fontFamily="$Inter_300Light"
                            >
                                {categoryTitle}
                            </Text>
                        </HStack>
                    </VStack>

                    {/* Botões de ação COM ICONES SVG */}
                    <HStack flex={1} justifyContent="flex-end" gap="$6" mt="$3">
                        <TouchableOpacity
                            onPress={onWithdraw}
                            style={styles.tabButton}
                            activeOpacity={0.7}
                        >
                            <VStack alignItems="center" gap="$1">
                                <Box
                                    width={44}
                                    height={44}
                                    borderRadius={22}
                                    alignItems="center"
                                    justifyContent="center"
                                    backgroundColor="$gray100"
                                >
                                    <Withdraw
                                        width={26}
                                        height={26}
                                        color={Colors.gray500}
                                    />
                                </Box>
                                <Text
                                    mt={1}
                                    fontSize={11}
                                    fontFamily="$Inter_300Light"
                                    color="$gray500"
                                >
                                    Sacar
                                </Text>
                            </VStack>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={onCards}
                            style={styles.tabButton}
                            activeOpacity={0.7}
                        >
                            <VStack alignItems="center" gap="$1">
                                <Box
                                    width={44}
                                    height={44}
                                    borderRadius={22}
                                    alignItems="center"
                                    justifyContent="center"
                                    backgroundColor="$gray100"
                                >
                                    <Card
                                        width={20}
                                        height={20}
                                        color={Colors.gray500}
                                    />
                                </Box>
                                <Text
                                    mt={1}
                                    fontSize={11}
                                    fontFamily="$Inter_300Light"
                                    color="$gray500"
                                >
                                    Cartões
                                </Text>
                            </VStack>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={onDonate}
                            style={styles.tabButton}
                            activeOpacity={0.7}
                        >
                            <VStack alignItems="center" gap="$1">
                                <Box
                                    width={44}
                                    height={44}
                                    borderRadius={22}
                                    alignItems="center"
                                    justifyContent="center"
                                    backgroundColor="$gray100"
                                >
                                    <Donation
                                        width={20}
                                        height={20}
                                        color={Colors.gray500}
                                    />
                                </Box>
                                <Text
                                    mt={1}
                                    fontSize={11}
                                    fontFamily="$Inter_300Light"
                                    color="$gray500"
                                >
                                    Doar
                                </Text>
                            </VStack>
                        </TouchableOpacity>
                    </HStack>
                </HStack>
            </VStack>
        );
    },
);
SaldoContainer.displayName = "SaldoContainer";

const TabButton = React.memo(
    ({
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
                style={styles.tabButton}
                activeOpacity={0.7}
            >
                <VStack alignItems="center" space="xs">
                    <Box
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
                        fontFamily={
                            isActive ? "$Inter_600SemiBold" : "$Inter_300Light"
                        }
                        color={isActive ? "$primaryDefault" : "$gray500"}
                    >
                        {title}
                    </Text>
                </VStack>
            </TouchableOpacity>
        );
    },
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
            receipt: 15000,
            refunds: 5000,
            payments: 2500,
            processing: 1200,
        }),
        [balance],
    );

    const getTotalBalance = useCallback(() => {
        return Object.values(balanceByCategory).reduce(
            (total, value) => total + value,
            0,
        );
    }, [balanceByCategory]);

    const formattedTotalBalance = useMemo(
        () => formatCurrency(getTotalBalance() / 100),
        [getTotalBalance],
    );

    const formattedCategoryBalance = useMemo(
        () =>
            formatCurrency(
                balanceByCategory[activeTab as keyof typeof balanceByCategory] /
                    100,
            ),
        [activeTab, balanceByCategory],
    );

    const getCategoryTitle = useCallback((tab: string) => {
        const titles: { [key: string]: string } = {
            all: "Disponível",
            receipt: "A receber",
            refunds: "Vinculado",
            payments: "Mediação",
            processing: "Processando",
        };
        return titles[tab] || "Disponível";
    }, []);

    const {
        data: queryTransactions,
        fetchNextPage: fetchNextTransactions,
        isLoading,
    } = useInfiniteQuery({
        queryKey: ["transactions", searchQuery, activeTab],
        queryFn: ({ pageParam = 0 }) => {
            const availabilityMapping: { [key: string]: string } = {
                all: "available",
                receipt: "waiting",
                refunds: "pending",
                payments: "analysis",
                processing: "processing",
            };
            return findTransactions(
                pageParam,
                searchQuery,
                availabilityMapping[activeTab],
            );
        },
        initialPageParam: 0,
        getNextPageParam: (lastPage) => lastPage?.nextPage ?? undefined,
        staleTime: 1000 * 60 * 5, // 5 minutos
    });

    const transactions = useMemo(
        () =>
            queryTransactions?.pages?.flatMap(
                (page) => page?.transactions ?? [],
            ) ?? [],
        [queryTransactions],
    );

    const hasMore =
        queryTransactions?.pages?.[queryTransactions.pages.length - 1]
            ?.nextPage != null;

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
            {
                key: "all",
                title: "Disponível",
                Icon: (p: { color: string }) => (
                    <Available width={23} height={23} {...p} />
                ),
            },
            {
                key: "receipt",
                title: "A receber",
                Icon: (p: { color: string }) => (
                    <ToReceive width={23} height={23} {...p} />
                ),
            },
            {
                key: "refunds",
                title: "Vinculado",
                Icon: (p: { color: string }) => (
                    <Held width={23} height={23} {...p} />
                ),
            },
            {
                key: "payments",
                title: "Mediação",
                Icon: (p: { color: string }) => (
                    <Mediation width={23} height={23} {...p} />
                ),
            },
            {
                key: "processing",
                title: "Processando",
                Icon: (p: { color: string }) => (
                    <Processing width={23} height={23} {...p} />
                ),
            }, // Ícone corrigido
        ],
        [],
    );

    return (
        <BaseContainer>
            <MainTitle
                onPressNotifications={() => router.push("/notifications")}
                iconLogo={<IconLogoDimber width={36} height={25} />}
                logo={<LogoDimber width={117} height={28} />}
                notificationsCount={notificationsCount}
                isBalanceVisible={isBalanceVisible}
                onToggleBalance={() => setIsBalanceVisible((v) => !v)}
            />

            <VStack
                borderWidth={1}
                bg="$white"
                borderColor="$gray200"
                elevation={0}
                borderRadius={20}
            >
                <HStack alignItems="center" padding="$4">
                    <SaldoContainer
                        isBalanceVisible={isBalanceVisible}
                        formattedTotalBalance={formattedTotalBalance}
                        formattedCategoryBalance={formattedCategoryBalance}
                        categoryTitle={getCategoryTitle(activeTab)}
                        onWithdraw={() => router.push("/(wallet)/(withdraw)")}
                        onCards={() => router.push("/(wallet)/(card)/cards")}
                        onDonate={() =>
                            router.push("/(wallet)/(donation)/list")
                        }
                    />
                </HStack>
                <Divider />
                <HStack alignItems="center" mt="$2" mb="$2" padding="$2">
                    <HStack
                        justifyContent="space-between"
                        gap="$1"
                        width="$full"
                    >
                        {tabsConfig.map(({ key, title, Icon }) => (
                            <TabButton
                                key={key}
                                title={title}
                                icon={
                                    <Icon
                                        color={
                                            activeTab === key
                                                ? Colors.primaryDefault
                                                : Colors.gray500
                                        }
                                    />
                                }
                                isActive={activeTab === key}
                                onPress={handleTabPress}
                                tabKey={key}
                            />
                        ))}
                    </HStack>
                </HStack>
            </VStack>

            <VStack flex={1}>
                <HStack
                    w="$full"
                    alignItems="center"
                    justifyContent="space-between"
                    marginTop={24}
                    marginBottom={2}
                >
                    <Text
                        fontSize={16}
                        fontFamily="$Inter_600SemiBold"
                        color="$gray800"
                    >
                        Últimas Transações
                    </Text>
                    <TouchableOpacity
                        onPress={() => router.push("/(wallet)/extract")}
                        style={styles.pillButton}
                    >
                        <Text
                            px="$1"
                            fontSize={11}
                            fontFamily="$Inter_400Regular"
                            color="$gray500"
                        >
                            {t("wallet.viewAll")}
                        </Text>
                    </TouchableOpacity>
                </HStack>

                {isLoading && transactions.length === 0 ? (
                    <VStack flex={1} mt="$4">
                        {[1, 2, 3].map((index) => (
                            <TransactionCardSkeleton key={index} />
                        ))}
                    </VStack>
                ) : transactions.length === 0 ? (
                    <EmptyTransactions
                        showClearFilters={!!searchQuery}
                        onClearFilters={handleClearFilters}
                    />
                ) : (
                    <FlatList
                        data={transactions}
                        keyExtractor={(item: any) => item.id.toString()}
                        renderItem={({ item }: { item: any }) => (
                            <TransactionCard transaction={item} />
                        )}
                        onEndReached={fetchMoreTransactions}
                        onEndReachedThreshold={0.5}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{ paddingBottom: 20 }}
                        ListFooterComponent={
                            isLoading ? <Spinner size="small" /> : null
                        }
                    />
                )}
            </VStack>
        </BaseContainer>
    );
}

// ------------ Styles ------------------

const styles = StyleSheet.create({
    pillButton: {
        alignItems: "center",
        justifyContent: "center",
        padding: 6,
        borderRadius: 16,
        backgroundColor: Colors.gray100,
    },
    tabButton: {
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 0,
        flex: 1,
    },
    balanceAmount: {
        fontSize: 14,
        fontFamily: "Inter_600SemiBold",
    },
    categoryBalance: {
        color: "#00A8FF",
        fontSize: 12,
    },
});
