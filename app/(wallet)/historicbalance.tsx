import React, { useState } from "react";
import { View, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import { useInfiniteQuery } from "@tanstack/react-query";

import { Feather } from "@expo/vector-icons";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";

import {
    Text,
    VStack,
    HStack,
    Spinner,
    FlatList,
    Box,
} from "@/gluestackComponents";

import { Colors } from "@/constants/Colors";
import { findTransactions } from "@/connection/transactions/TransactionConnection";

import {
    TransactionCard,
    TransactionCardSkeleton,
    EmptyTransactions,
} from "@/components/transactions";

import HeaderContainer from "@/components/ui/HeaderContainer";

import { BaseContainer } from "@/components/ui/BaseContainer";
import { useBalance } from "@/providers/BalanceProvider";
import { formatCurrency } from "@/utils/formatters";

export default function HistoricBalanceScreen() {
    const [searchQuery, setSearchQuery] = useState("");

    const [selectedPeriod, setSelectedPeriod] = useState<number | null>(null);

    const [activeTab, setActiveTab] = useState("all");

    const { balance } = useBalance();

    const formattedBalance =
        balance !== null ? formatCurrency(balance / 100) : "R$ 0,00";

    const {
        data: queryTransactions,

        fetchNextPage: fetchNextTransactions,

        isLoading,
    } = useInfiniteQuery({
        queryKey: ["transactions", searchQuery, selectedPeriod, activeTab],

        queryFn: ({ pageParam }) => {
            let availabilityFilter: string | undefined;

            switch (activeTab) {
                case "all":
                    availabilityFilter = "available";
                    break;
                case "receipt":
                    availabilityFilter = "waiting";
                    break;
                case "refunds":
                    availabilityFilter = "pending";
                    break;
                case "payments":
                    availabilityFilter = "analysis";
                    break;
                default:
                    availabilityFilter = undefined;
            }

            return findTransactions(pageParam, searchQuery, availabilityFilter);
        },

        initialPageParam: 0,

        getNextPageParam: (lastPage) => {
            return lastPage?.nextPage !== null ? lastPage.nextPage : undefined;
        },

        staleTime: 1000 * 60 * 5,
    });

    const transactions =
        queryTransactions?.pages

            ?.filter((page) => page && page.transactions)

            .flatMap((page) => page.transactions) ?? [];

    const hasMore =
        queryTransactions?.pages?.[queryTransactions.pages.length - 1]
            ?.nextPage !== null;

    const fetchMoreTransactions = async () => {
        if (!hasMore || isLoading) return;

        await fetchNextTransactions();
    };

    const filteredTransactions = transactions;

    const ValueContainer = () => {
        return (
            <View style={styles.balanceCard}>
                <Text style={styles.balanceLabel}>Saldo Disponível</Text>
                <Text style={styles.balanceAmount}>{formattedBalance}</Text>

                <View style={styles.balanceActions}>
                    <TouchableOpacity style={styles.balanceAction}>
                        <Feather
                            name="refresh-cw"
                            size={16}
                            color={Colors.gray500}
                        />

                        <Text style={styles.balanceActionText}>Atualizar</Text>
                    </TouchableOpacity>
                </View>
            </View>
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
                        size="xs"
                        fontFamily={
                            isActive
                                ? "$Inter_600SemiBold"
                                : "$Inter_400Regular"
                        }
                        color={isActive ? "#00A8FF" : Colors.gray500}
                    >
                        {title}
                    </Text>
                </VStack>
            </TouchableOpacity>
        );
    };

    const TabsContainer = () => {
        const handleTabPress = (tab: string) => {
            setActiveTab(tab);
        };

        return (
            <VStack mt="$4">
                <ScrollView
                    horizontal={true}
                    showsHorizontalScrollIndicator={false}
                >
                    <HStack justifyContent="space-between" position="relative">
                    <TabButton
                        title="Disponivel"
                        icon={
                            <Feather
                                name="check-circle"
                                size={24}
                                color={
                                    activeTab === "all"
                                        ? "#00A8FF"
                                        : Colors.gray500
                                }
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
                                size={24}
                                color={
                                    activeTab === "receipt"
                                        ? "#00A8FF"
                                        : Colors.gray500
                                }
                            />
                        }
                        isActive={activeTab === "receipt"}
                        onPress={handleTabPress}
                        tabKey="receipt"
                    />
                    <TabButton
                        title="Vínculado"
                        icon={
                            <FontAwesome6
                                name="money-bills"
                                size={24}
                                color={
                                    activeTab === "refunds"
                                        ? "#00A8FF"
                                        : Colors.gray500
                                }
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
                                size={24}
                                color={
                                    activeTab === "payments"
                                        ? "#00A8FF"
                                        : Colors.gray500
                                }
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
                                size={24}
                                color={
                                    activeTab === "processing"
                                        ? "#00A8FF"
                                        : Colors.gray500
                                }
                            />
                        }
                        isActive={activeTab === "processing"}
                        onPress={handleTabPress}
                        tabKey="processing"
                    />
                </HStack>
                </ScrollView>
            </VStack>
        );
    };

    return (
        <BaseContainer>
            <HeaderContainer title="Saldo a receber" />

            <ValueContainer />

            <TabsContainer />

            <VStack flex={1} mt="$4">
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
                        keyExtractor={(item: any) =>
                            item.id?.toString() || Math.random().toString()
                        }
                        renderItem={({ item }: { item: any }) => (
                            <TransactionCard transaction={item} />
                        )}
                        onEndReached={fetchMoreTransactions}
                        onEndReachedThreshold={0.5}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{ paddingBottom: 20 }}
                        ListFooterComponent={
                            isLoading ? (
                                <VStack
                                    alignItems="center"
                                    justifyContent="center"
                                    py="$4"
                                >
                                    <Spinner size="small" />
                                </VStack>
                            ) : null
                        }
                    />
                )}
            </VStack>
        </BaseContainer>
    );
}

const styles = StyleSheet.create({
    scrollContainer: {
        marginTop: 12,
    },

    // Estilos para as tabs

    tabButton: {
        alignItems: "center",

        justifyContent: "center",

        paddingVertical: 8,

        width: 80,
    },

    activeTabButton: {
        borderBottomWidth: 0,
    },

    // Estilos para os chips de filtro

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

    // Estilos para opções de período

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

        marginTop: 20,
    },

    itemIcon: {
        width: 28,

        height: 28,
    },

    itemTextContainer: {
        marginLeft: 12,
    },

    modalBottom: {
        position: "absolute",

        bottom: 0,

        paddingTop: 12,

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
        padding: 14,
        marginTop: 24,
    },

    balanceLabel: {
        color: Colors.gray700,
        fontSize: 14,
        opacity: 0.9,
        fontFamily: "Inter_400Regular",
    },

    balanceAmount: {
        color: Colors.gray700,
        fontSize: 24,
        fontFamily: "Inter_600SemiBold",
        marginVertical: 4,
    },

    balanceActions: { flexDirection: "row", marginTop: 8 },

    balanceAction: {
        flexDirection: "row",
        alignItems: "center",
        marginRight: 20,
    },

    balanceActionText: {
        color: Colors.gray600,
        marginLeft: 4,
        fontSize: 14,
        opacity: 0.9,
        fontFamily: "Inter_400Regular",
    },
});
