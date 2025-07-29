import React, { useState } from "react";

import { TouchableOpacity, StyleSheet } from "react-native";

import { useRouter } from "expo-router";

import { Feather } from "@expo/vector-icons";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { MaterialIcons } from "@expo/vector-icons";

import {
    Text,
    VStack,
    HStack,
    Input,
    ScrollView,
    InputSlot,
    InputIcon,
    InputField,
    Modal,
    Spinner,
    FlatList,
    Box,
} from "@/gluestackComponents";

import { Calendar, Search } from "lucide-react-native";

import { Colors } from "@/constants/Colors";

import { useInfiniteQuery } from "@tanstack/react-query";

import { findTransactions } from "@/connection/transactions/TransactionConnection";

import {
    TransactionCard,
    TransactionCardSkeleton,
    EmptyTransactions,
} from "@/components/transactions";

import HeaderContainer from "@/components/HeaderContainer";
import { BaseContainer } from "@/components/BaseContainer";

export default function ExtractsPay() {
    const [modalVisible, setModalVisible] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedPeriod, setSelectedPeriod] = useState<number | null>(null);
    const [activeTab, setActiveTab] = useState("all");
    const router = useRouter();
    const {
        data: queryTransactions,
        fetchNextPage: fetchNextTransactions,
        isLoading,
    } = useInfiniteQuery({
        queryKey: ["transactions", searchQuery, selectedPeriod],
        queryFn: ({ pageParam }) => findTransactions(pageParam, searchQuery),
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

    // Filtrar transações com base na tab ativa
    const filteredTransactions = transactions.filter((transaction) => {
        if (activeTab === "all") return true;
        if (activeTab === "payments" && transaction.type === "PAYMENT")
            return true;
        if (activeTab === "refunds" && transaction.type === "REFUND")
            return true;
        if (
            activeTab === "receipt" &&
            (transaction.type === "DEPOSIT" ||
                (transaction.description &&
                    transaction.description.toLowerCase().includes("depósito")))
        )
            return true;
        return false;
    });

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
            <VStack>
            <ScrollView
                horizontal={true}
                showsHorizontalScrollIndicator={false}
            >
                <HStack justifyContent="space-between" position="relative">
                    <TabButton
                        title="Todos"
                        icon={
                            <Feather
                                name="grid"
                                size={20}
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
                        title="Recebimentos"
                        icon={
                            <MaterialCommunityIcons
                                name="bank-plus"
                                size={22}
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
                            title="Pagamentos"
                            icon={
                                <MaterialCommunityIcons
                                    name="bank-minus"
                                    size={22}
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
                                title="Saques"
                                icon={
                                    <MaterialCommunityIcons
                                        name="bank-transfer"
                                        size={22}
                                        color={
                                            activeTab === "withdraw"
                                                ? "#00A8FF"
                                                : Colors.gray500
                                        }
                                    />
                                }
                                isActive={activeTab === "withdraw"}
                                onPress={handleTabPress}
                                tabKey="withdraw"
                            />
                    <TabButton
                        title="Estornos"
                        icon={
                            <MaterialCommunityIcons
                                name="bank-off"
                                size={20}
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
                        title="Mediações"
                        icon={
                            <MaterialCommunityIcons
                                name="bank-remove"
                                size={22}
                                color={
                                    activeTab === "mediation"
                                        ? "#00A8FF"
                                        : Colors.gray500
                                }
                            />
                        }
                        isActive={activeTab === "mediation"}
                        onPress={handleTabPress}
                        tabKey="mediation"
                    />
                </HStack>
                </ScrollView>
            </VStack>
        );
    };

    const FilterChips = () => (
        <HStack>
            <ScrollView
                horizontal={true}
                showsHorizontalScrollIndicator={false}
                style={styles.scrollContainer}
            >
                <HStack space="md">
                    <TouchableOpacity
                        onPress={() => setModalVisible(true)}
                        style={styles.filterChip}
                    >
                        <HStack alignItems="center" gap="$2">
                            <Calendar size={14} color={Colors.gray500} />
                            <Text
                                fontSize="$xs"
                                fontFamily="$Inter_400Regular"
                                color="$gray600"
                            >
                                Período
                            </Text>
                            <Feather
                                name="chevron-down"
                                size={14}
                                color={Colors.gray500}
                            />
                        </HStack>
                    </TouchableOpacity>

                    {selectedPeriod && (
                        <TouchableOpacity
                            onPress={() => setSelectedPeriod(null)}
                            style={[styles.filterChip, styles.activeFilterChip]}
                        >
                            <HStack alignItems="center" gap="$2">
                                <Text
                                    fontSize="$xs"
                                    fontFamily="$Inter_500Medium"
                                    color="#00A8FF"
                                >
                                    {`Últimos ${selectedPeriod} dias`}
                                </Text>
                                <Feather name="x" size={14} color="#00A8FF" />
                            </HStack>
                        </TouchableOpacity>
                    )}

                    {searchQuery && activeTab === "all" && (
                        <TouchableOpacity
                            onPress={() => {
                                setSearchQuery("");
                                setActiveTab("all");
                            }}
                            style={[styles.filterChip, styles.activeFilterChip]}
                        >
                            <HStack alignItems="center" gap="$2">
                                <Text
                                    size="sm"
                                    fontFamily="$Inter_500Medium"
                                    color="#00A8FF"
                                >
                                    {searchQuery}
                                </Text>
                                <Feather name="x" size={16} color="#00A8FF" />
                            </HStack>
                        </TouchableOpacity>
                    )}
                </HStack>
            </ScrollView>
        </HStack>
    );

    const handlePeriodSelect = (days: number) => {
        setSelectedPeriod(days);
        setModalVisible(false);
    };

    return (
        <BaseContainer gap="$4">
            <HeaderContainer title="Extrato" />

            <Input
                mt="$2"
                variant="rounded"
                bgColor="$gray100"
                size="md"
                borderWidth={0}
            >
                <InputSlot bgColor="$gray100" pl="$5" >
                    <InputIcon>
                        <Search size={18} color={Colors.gray400} />
                    </InputIcon>
                </InputSlot>

                <InputField
                    pl="$3"
                    bgColor="$gray100"
                    placeholder="Pesquisar"
                    placeholderTextColor="$gray400"
                    size="md"
                    value={searchQuery}
                    onChangeText={(text) => {
                        setSearchQuery(text);
                        if (text === "") setActiveTab("all");
                    }}
                />
            </Input>

            <TabsContainer />

            <FilterChips />

            <Modal isOpen={modalVisible} onClose={() => setModalVisible(false)}>
                <Modal.Content style={styles.modalBottom}>
                    <Modal.Header>
                        <HStack
                            justifyContent="space-between"
                            alignItems="center"
                            width="100%"
                        >
                            <Text
                                fontFamily="Inter_600SemiBold"
                                size="md"
                                color="$gray700"
                            >
                                Filtrar por período
                            </Text>
                            <TouchableOpacity
                                onPress={() => setModalVisible(false)}
                            >
                                <Feather
                                    name="x"
                                    size={20}
                                    color={Colors.gray700}
                                />
                            </TouchableOpacity>
                        </HStack>
                    </Modal.Header>

                    <VStack mt="$4" space="md">
                        {[15, 30, 60, 90].map((days) => (
                            <TouchableOpacity
                                key={days}
                                onPress={() => handlePeriodSelect(days)}
                                style={[
                                    styles.periodOption,
                                    selectedPeriod === days &&
                                        styles.selectedPeriodOption,
                                ]}
                            >
                                <HStack
                                    alignItems="center"
                                    justifyContent="space-between"
                                    width="100%"
                                >
                                    <Text
                                        fontFamily={
                                            selectedPeriod === days
                                                ? "Inter_500Medium"
                                                : "Inter_400Regular"
                                        }
                                        size="md"
                                        color={
                                            selectedPeriod === days
                                                ? "#00A8FF"
                                                : "$gray700"
                                        }
                                    >
                                        Últimos {days} dias
                                    </Text>
                                    {selectedPeriod === days && (
                                        <Box
                                            width={20}
                                            height={20}
                                            borderRadius={10}
                                            backgroundColor="#00A8FF"
                                            alignItems="center"
                                            justifyContent="center"
                                        >
                                            <Feather
                                                name="check"
                                                size={12}
                                                color="#FFFFFF"
                                            />
                                        </Box>
                                    )}
                                </HStack>
                            </TouchableOpacity>
                        ))}
                    </VStack>

                    <Modal.Footer>
                        <TouchableOpacity
                            onPress={() => {
                                setSelectedPeriod(null);
                                setModalVisible(false);
                            }}
                        >
                            <Text style={styles.cancelButton}>
                                Limpar filtros
                            </Text>
                        </TouchableOpacity>
                    </Modal.Footer>
                </Modal.Content>
            </Modal>

            <VStack flex={1} >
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
        marginTop: 0,
    },

    tabButton: {
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 8,
        width: 86,
    },

    activeTabButton: {
        borderBottomWidth: 0,
    },

    // Estilos para os chips de filtro
    filterChip: {
        borderRadius: 20,
        borderColor: Colors.gray200,
        borderWidth: 0.5,
        backgroundColor: Colors.gray100,
        paddingHorizontal: 12,
        paddingVertical: 6,
        alignItems: "center",
        justifyContent: "center",
    },

    activeFilterChip: {
        backgroundColor: "#00A8FF10",
        borderColor: Colors.primaryDefault,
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
});
