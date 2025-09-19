import React, { useState, useMemo } from "react";
import { TouchableOpacity, StyleSheet, Platform } from "react-native";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import Payment from "@/assets/icons/appIcons/payment.svg";
import Receipt from "@/assets/icons/appIcons/receipt.svg";
import All from "@/assets/icons/appIcons/all.svg";
import Refund from "@/assets/icons/appIcons/refund.svg";
import Withdrawal from "@/assets/icons/appIcons/withdrawal.svg";
import Mediation from "@/assets/icons/appIcons/mediation.svg";
import { AlertMessage } from "@/components/ui/AlertMessage"; 
import Ionicons from '@expo/vector-icons/Ionicons';
import { useTranslation } from "react-i18next";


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
    Button,
    ButtonText,
    Divider,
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
import HeaderContainer from "@/components/ui/HeaderContainer";
import { BaseContainer } from "@/components/ui/BaseContainer";
import DateTimePicker from "@react-native-community/datetimepicker";
import EmptyList from "@/components/ui/EmptyList.tsx";
export default function ExtractsPay() {
    const [modalVisible, setModalVisible] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedPeriod, setSelectedPeriod] = useState<number | { start: Date; end: Date } | null>(null);
    const [startDate, setStartDate] = useState(new Date());
    const [endDate, setEndDate] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [datePickerTarget, setDatePickerTarget] = useState<'start' | 'end'>('start');
    const [activeTab, setActiveTab] = useState("all");
    const router = useRouter();
    const { t } = useTranslation();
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

    // SEM LIMITE: mostra todas as transações de acordo com a aba/filtro
    const filteredTransactions = useMemo(() => {
        if (!transactions.length) return [];

        if (activeTab === "all") {
            return transactions
                .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        } else {
            return transactions
                .filter((transaction) => {
                    switch (activeTab) {
                        case "payments": return transaction.type === "PAYMENT";
                        case "refunds": return transaction.type === "REFUND";
                        case "receipt":
                            return (
                                transaction.type === "DEPOSIT" ||
                                (transaction.description && transaction.description.toLowerCase().includes("depósito"))
                            );
                        case "withdraw": return transaction.type === "WITHDRAW";
                        case "mediation": return transaction.type === "MEDIATION";
                        default: return false;
                    }
                })
                .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        }
    }, [transactions, activeTab]);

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
                <VStack alignItems="center" space="xs" >
                    <Box
                        width={44}
                        height={44}
                        borderRadius={22}
                        alignItems="center"
                        justifyContent="center"
                        backgroundColor={isActive ? "#00A8FF20" : "$gray100"}
                    >
                                            {icon && (
                                              <icon.type
                                                {...icon.props}
                                                color={isActive ? Colors.primaryDefault : Colors.gray700}
                                                size={22}
                                              />
                                            )}
                    </Box>
                    <Text
                      fontSize={11}
                      fontFamily={isActive ? "$Inter_600SemiBold" : "$Inter_400Regular"}
                      color={isActive ? "$primaryDefault" : "$gray700"}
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
                <HStack justifyContent="space-between" alignItems="center" position="relative" ml="-18">
                    <TabButton
                        title= {t("extracts.generalTab")}

                        icon={
                            <All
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
                        title={t("extracts.receivedTab")}
                        icon={
                            <Receipt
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
                        title={t("extracts.sentTab")}
                        icon={
                            <Payment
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
                        title={t("extracts.cancelledTab")}
                        icon={
                            <Refund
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
                        title={t("extracts.withdrawalsTab")}
                        icon={
                            <Withdrawal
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
                        title={t("extracts.mediationsTab")}
                        icon={
                            <Refund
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
                        title={t("extracts.mediationsTab")}
                        icon={
                            <Mediation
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

    const getPeriodLabel = () => {
        if (typeof selectedPeriod === 'number') {
        return t("extracts.lastDaysLabel", { selectedPeriod });
        }
        if (selectedPeriod && typeof selectedPeriod === 'object') {
            return `${selectedPeriod.start.toLocaleDateString('pt-BR')} - ${selectedPeriod.end.toLocaleDateString('pt-BR')}`;
        }
        return '';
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
                               {t("extracts.periodLabel")}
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
                                    {getPeriodLabel()}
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

    const handlePeriodSelect = (period: number | { start: Date; end: Date }) => {
        setSelectedPeriod(period);
        setModalVisible(false);
    };

    const showDatepickerFor = (target: 'start' | 'end') => {
        setDatePickerTarget(target);
        setShowDatePicker(true);
    };

    const onDateChange = (event: any, selectedDate?: Date) => {
        setShowDatePicker(Platform.OS === 'ios');
        if (selectedDate) {
            if (datePickerTarget === 'start') {
                setStartDate(selectedDate);
            } else {
                setEndDate(selectedDate);
            }
        }
    };

    const applyManualDateFilter = () => {
        handlePeriodSelect({ start: startDate, end: endDate });
    };

    return (
        <BaseContainer gap="$4">
            <HeaderContainer title= {t("extracts.headerTitle")} />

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
                    placeholder= {t("extracts.searchPlaceholder")}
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
                                {t("extracts.filterByPeriod")}
                            </Text>
                            <TouchableOpacity
                                onPress={() => setModalVisible(false)}
                                style={{
                                    width: 36,
                                    height: 36,
                                    borderRadius: 18,
                                    backgroundColor: Colors.gray100,
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                            >
                                <Feather name="x" size={20} color={Colors.gray700} />
                            </TouchableOpacity>
                        </HStack>
                    </Modal.Header>

                    <VStack mt="$4" space="lg">
                        <HStack space="md" flexWrap="wrap">
                            {[15, 30, 60, 90].map((days) => (
                                <TouchableOpacity
                                    key={days}
                                    onPress={() => handlePeriodSelect(days)}
                                    style={[
                                        styles.periodPill,
                                        selectedPeriod === days && styles.selectedPeriodPill,
                                    ]}
                                >
                                    <Text
                                        fontFamily={
                                            selectedPeriod === days
                                                ? "Inter_500Medium"
                                                : "Inter_400Regular"
                                        }
                                        size="sm"
                                        color={
                                            selectedPeriod === days
                                                ? "#00A8FF"
                                                : "$gray700"
                                        }
                                    >
                                        {t("extracts.lastDaysLabel", { selectedPeriod: days })}
                                    </Text>

                                </TouchableOpacity>
                            ))}
                        </HStack>
                        <Divider my="$2" />
                        <Text fontFamily="$Inter_500Medium" color="$gray700" size="md">
                           {t("extracts.selectPeriodManually")}
                        </Text>
                        <HStack justifyContent="space-between" alignItems="center" mt="$2">
                            <TouchableOpacity onPress={() => showDatepickerFor('start')} style={styles.dateInput}>
                                <VStack>
                                    <Text size="xs" color="$gray500">{t("extracts.fromLabel")}</Text>
                                    <Text size="sm" color="$gray800">{startDate.toLocaleDateString('pt-BR')}</Text>
                                </VStack>
                                <Calendar size={18} color={Colors.gray500} />
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => showDatepickerFor('end')} style={styles.dateInput}>
                                <VStack>
                                    <Text size="xs" color="$gray500">{t("extracts.toLabel")}</Text>
                                    <Text size="sm" color="$gray800">{endDate.toLocaleDateString('pt-BR')}</Text>
                                </VStack>
                                <Calendar size={18} color={Colors.gray500} />
                            </TouchableOpacity>
                        </HStack>
                        <Button mt="$4" onPress={applyManualDateFilter} >
                            <ButtonText>{t("extracts.applyManualFilter")}</ButtonText>
                        </Button>
                    </VStack>

                    <Modal.Footer>
                        <TouchableOpacity
                            onPress={() => {
                                setSelectedPeriod(null);
                                setModalVisible(false);
                            }}
                        >
                            <Text style={styles.cancelButton}>
                                {t("extracts.clearFilters")}
                            </Text>
                        </TouchableOpacity>
                    </Modal.Footer>
                </Modal.Content>
            </Modal>

            {showDatePicker && (
                <DateTimePicker
                    testID="dateTimePicker"
                    value={datePickerTarget === 'start' ? startDate : endDate}
                    mode="date"
                    is24Hour={true}
                    display="default"
                    onChange={onDateChange}
                />
            )}

            <VStack flex={1} >
                {isLoading && filteredTransactions.length === 0 ? (
                    <VStack flex={1} mt="$4">
                        {[1, 2, 3].map((index) => (
                            <TransactionCardSkeleton key={index} />
                        ))}
                    </VStack>
                ) : filteredTransactions.length === 0 ? (
                    <AlertMessage
                         icon={ <Ionicons name="alert-circle-outline" size={34} color={Colors.gray400} /> }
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

// Seus estilos permanecem exatamente iguais!
const styles = StyleSheet.create({
    scrollContainer: {
        marginTop: 0,
    },
    tabButton: {
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 8,
        width: 82,
    },
    activeTabButton: {
        borderBottomWidth: 0,
    },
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
    periodPill: {
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 20,
        backgroundColor: Colors.gray100,
        borderWidth: 1,
        borderColor: Colors.gray200,
        marginBottom: 8,
    },
    selectedPeriodPill: {
        backgroundColor: "#00A8FF10",
        borderColor: "#00A8FF",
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
    cancelButton: {
        color: "#00A8FF",
        textAlign: "center",
        fontFamily: "Inter_500Medium",
        marginBottom: 8,
    },
    dateInput: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Colors.gray200,
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 8,
        width: '48%',
    },
});
