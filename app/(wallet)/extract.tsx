import React, { useState, useEffect } from "react";

import { Ionicons } from "@expo/vector-icons";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { FontAwesome5 } from "@expo/vector-icons";
import { MaterialIcons } from "@expo/vector-icons";
import { SimpleLineIcons } from "@expo/vector-icons";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import { View, TouchableOpacity, StyleSheet, Animated } from "react-native";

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
    Image,
    Spinner,
    FlatList,
    Box,
    Divider,
} from "@/gluestackComponents";

import { Calendar, Search } from "lucide-react-native";

import { Colors } from "@/constants/Colors";

import Payment from "@/assets/icons/appIcons/payment.svg";
import Refund from "@/assets/icons/appIcons/refundPayment.svg";

import { useInfiniteQuery } from "@tanstack/react-query";

import {
    findTransactions,
    Transaction,
} from "@/connection/transactions/TransactionConnection";

import { formatCurrency } from "@/utils/formatters";

import HeaderContainer from "@/components/HeaderContainer";
import { SkeletonBox } from "@/components/utils/SkeletonBox";
import { BaseContainer } from "@/components/BaseContainer";

const iconlistpay = require("@/assets/images/iconlistpay.png");

export default function ExtractsPay() {
    const [modalVisible, setModalVisible] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedPeriod, setSelectedPeriod] = useState<number | null>(null);
    const [activeTab, setActiveTab] = useState("all");
    const [tabIndicatorAnim] = useState(new Animated.Value(0));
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
    const filteredTransactions = transactions.filter(transaction => {
        if (activeTab === "all") return true;
        if (activeTab === "payments" && transaction.type === "PAYMENT") return true;
        if (activeTab === "refunds" && transaction.type === "REFUND") return true;
        if (activeTab === "receipt" && 
            (transaction.type === "DEPOSIT" || 
             (transaction.description && transaction.description.toLowerCase().includes("depósito")))) 
            return true;
        return false;
    });
 
    const TabButton = ({ title, icon, isActive, onPress, tabKey }) => {
        return (
            <TouchableOpacity 
                onPress={() => onPress(tabKey)}
                style={[
                    styles.tabButton,
                    isActive && styles.activeTabButton
                ]}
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
                        fontFamily={isActive ? "$Inter_600SemiBold" : "$Inter_400Regular"} 
                        color={isActive ? "#00A8FF" : Colors.gray500}
                    >
                        {title}
                    </Text>
                </VStack>
            </TouchableOpacity>
        );
    };

    const TabsContainer = () => {
        const handleTabPress = (tab) => {
            setActiveTab(tab);
        };


        return (
            <VStack mt="$4">
                <HStack justifyContent="space-between" position="relative">
                    <TabButton 
                        title="Todos" 
                        icon={<Feather name="grid" size={20} color={activeTab === "all" ? "#00A8FF" : Colors.gray500} />}
                        isActive={activeTab === "all"} 
                        onPress={handleTabPress}
                        tabKey="all"
                    />
                    <TabButton 
                        title="Recebimentos" 
                        icon={<MaterialCommunityIcons name="bank-transfer-in" size={22} color={activeTab === "receipt" ? "#00A8FF" : Colors.gray500} />}
                        isActive={activeTab === "receipt"} 
                        onPress={handleTabPress}
                        tabKey="receipt"
                    />
                    <TabButton 
                        title="Estornos" 
                        icon={<MaterialIcons name="assignment-return" size={20} color={activeTab === "refunds" ? "#00A8FF" : Colors.gray500} />}
                        isActive={activeTab === "refunds"} 
                        onPress={handleTabPress}
                        tabKey="refunds"
                    />
                    <TabButton 
                        title="Pagamentos" 
                        icon={<MaterialCommunityIcons name="bank-transfer-out" size={22} color={activeTab === "payments" ? "#00A8FF" : Colors.gray500} />}
                        isActive={activeTab === "payments"} 
                        onPress={handleTabPress}
                        tabKey="payments"
                    />
                </HStack>

            </VStack>
        );
    };

    // Componente de filtros rápidos (chips)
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
                            <Calendar size={16} color={Colors.gray800} />
                            <Text size="sm" fontFamily="$Inter_400Regular" color="$gray700">
                                Período
                            </Text>
                            <Feather name="chevron-down" size={16} color={Colors.gray700} />
                        </HStack>
                    </TouchableOpacity>
                    
                    {selectedPeriod && (
                        <TouchableOpacity 
                            onPress={() => setSelectedPeriod(null)} 
                            style={[styles.filterChip, styles.activeFilterChip]}
                        >
                            <HStack alignItems="center" gap="$2">
                                <Text size="sm" fontFamily="$Inter_500Medium" color="#00A8FF">
                                    {`Últimos ${selectedPeriod} dias`}
                                </Text>
                                <Feather name="x" size={16} color="#00A8FF" />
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
                                <Text size="sm" fontFamily="$Inter_500Medium" color="#00A8FF">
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

    // Função para determinar o tipo de transação e retornar os dados visuais correspondentes
    const getTransactionCategory = (transaction) => {
        // Categorias de transação com estilos visuais específicos
        const categories = {
            payment: {
                icon: <Ionicons name="chatbubble-ellipses" size={20} color="#FFFFFF" />,
                backgroundColor: "#00a8ff",
                gradient: ["#00a8ff", "#00a8ff"]
            },
            refund: {
                icon: <MaterialIcons name="assignment-return" size={18} color="#FFFFFF" />,
                backgroundColor: "#FA8C16",
                gradient: ["#FA8C16", "#D46B08"]
            },
            chat: {   
                icon: <MaterialCommunityIcons name="bank-transfer-in"  size={18} color="#FFFFFF" />,
                backgroundColor: "#13C2C2",
                gradient: ["#13C2C2", "#08979C"]
            },
            receipt: {
                icon: <MaterialCommunityIcons name="bank-transfer-out" size={18} color="#FFFFFF" />,
                backgroundColor: "#52C41A",
                gradient: ["#52C41A", "#389E0D"]
            },
            withdrawal: {
                icon: <FontAwesome5 name="money-bill-wave" size={16} color="#FFFFFF" />,
                backgroundColor: "#F5222D",
                gradient: ["#F5222D", "#CF1322"]
            },
            expense: {
                icon: <SimpleLineIcons name="arrow-down" size={18} color="#FFFFFF" />,
                backgroundColor: "#722ED1",
                gradient: ["#722ED1", "#531DAB"]
            },
            income: {
                icon: <SimpleLineIcons name="arrow-up" size={18} color="#FFFFFF" />,
                backgroundColor: "#52C41A",
                gradient: ["#52C41A", "#389E0D"]
            }
        };

        // Determinar a categoria com base nos dados da transação
        if (transaction.type === "PAYMENT") {
            return categories.payment;
        } else if (transaction.type === "REFUND") {
            return categories.refund;
        } else if (transaction.intention === "CHAT_APRESENTATION") {
            return categories.chat;
        } else if (transaction.description && transaction.description.toLowerCase().includes("depósito")) {
            return categories.receipt;
        } else if (transaction.description && transaction.description.toLowerCase().includes("saque")) {
            return categories.withdrawal;
        } else if (transaction.amount < 0) {
            return categories.expense;
        } else {
            return categories.income;
        }
    };

    const TransactionCard = ({ transaction }: { transaction: Transaction }) => {
        if (!transaction) return null;

        const isNegative = transaction.type !== "DEPOSIT";
        const formattedAmount = formatCurrency(
            Math.abs(transaction.amount / 100 || 0),
        );
    

        // Obter categoria e estilo visual para esta transação
        const category = getTransactionCategory(transaction);

        return (
          <TouchableOpacity
            onPress={() => router.push("/detailinfomsg")}
          >
            <VStack gap="$4" mr="$1" >
                <HStack mt="$4"
                 alignItems= "center"
                 width="100%"
                 justifyContent="space-between"
               >
                    <HStack justifyContent="space-between" alignItems="center">
                        <Box 
                            width={36} 
                            height={36} 
                            borderRadius={18} 
                            alignItems="center" 
                            justifyContent="center" 
                            backgroundColor={category.backgroundColor}
                            style={{
                                shadowColor: category.backgroundColor,
                                shadowOffset: { width: 0, height: 2 },
                                shadowOpacity: 0.3,
                                shadowRadius: 3,
                                elevation: 3
                            }}
                        >
                            {category.icon}           
                        </Box>

                        <VStack px="$3">
                            <HStack alignItems="center" >
                                <Text  maxWidth={250} size="md" lineHeight="$xs" fontFamily="$Inter_500Medium" color="$gray900">
                                    {transaction.intention === "CHAT_APRESENTATION"
                                        ? transaction.type === "PAYMENT"
                                            ? "Pagamento para " +
                                            (transaction.destinationName || "")
                                            : transaction.description.toLowerCase() ===
                                                "depósito automático para pagamento"
                                            ? "Saldo provisionado"
                                            : "Recebimento de " +
                                                (transaction.destinationName || "")
                                        : transaction.description}
                                </Text>

                            </HStack>

                            <Text
                                maxWidth={250}
                                size="sm"
                                lineHeight="$xs"
                                color="$gray600"
                                fontFamily="$Inter_400Regular"
                            >
                                {transaction.description || "Transação"}
                            </Text>
                            
                        </VStack>
                    </HStack>
                        
                    <VStack alignItems="flex-end" >
                        <Text
                            fontFamily="$Inter_500Medium"
                            size="sm"
                            color={isNegative ? "$red900" : "$gray800"}
                        >
                            {isNegative
                                ? `- ${formattedAmount}`
                                : `+ ${formattedAmount}`}
                        </Text>
                       <Text
                         size="xs"
                         color="$gray500"
                         fontFamily="$Inter_400Regular" >
                        {transaction.createdAt} 10 maio
                       </Text>

                    </VStack>
                </HStack>
                <Divider/>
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
                <View style={styles.divider} />
            </View>
        );
    };

    const handlePeriodSelect = (days: number) => {
        setSelectedPeriod(days);
        setModalVisible(false);
    };

    // Componente para exibir mensagem quando não há transações
    const EmptyTransactions = () => (
        <VStack
            alignItems="center"
            justifyContent="center"
            flex={1}
            mt="$8"
            gap="$4"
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
            <VStack alignItems="center" gap="$2">
                <Text size="md" fontFamily="$Inter_600SemiBold" textAlign="center" color="$gray500">
                    Nenhuma transação encontrada
                </Text>
                <Text size="sm" textAlign="center" color="$gray500" maxWidth={250}>
                    Não encontramos transações com os filtros selecionados
                </Text>
            </VStack>
            {(searchQuery || selectedPeriod) && (
                <TouchableOpacity 
                    onPress={() => {
                        setSearchQuery("");
                        setSelectedPeriod(null);
                        setActiveTab("all");
                    }}
                    style={styles.clearFiltersButton}
                >
                    <Text color="$primaryDefault" fontFamily="$Inter_500Medium" size="sm">
                        Limpar filtros
                    </Text>
                </TouchableOpacity>
            )}
        </VStack>
    );

    return (
        <BaseContainer >
            
            <HeaderContainer title="Extrato" />

            <Input
                mt="$6"
                variant="rounded"
                bgColor="$gray100"
                size="xl"
                borderWidth={0}
            >
                <InputSlot bgColor="$gray100" pl="$5" pt="$1">
                    <InputIcon>
                        <Search size={20} color={Colors.gray700} />
                    </InputIcon>
                </InputSlot>

                <InputField
                    pl="$3"
                    bgColor="$gray100"
                    placeholder="Pesquisar"
                    placeholderTextColor="$gray500"
                    size="lg"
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
                        <HStack justifyContent="space-between" alignItems="center" width="100%">
                            <Text fontFamily="Inter_600SemiBold" size="md" color="$gray700">
                                Filtrar por período
                            </Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)}>
                                <Feather name="x" size={20} color={Colors.gray700} />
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
                                    selectedPeriod === days && styles.selectedPeriodOption
                                ]}
                            >
                                <HStack alignItems="center" justifyContent="space-between" width="100%">
                                    <Text 
                                        fontFamily={selectedPeriod === days ? "Inter_500Medium" : "Inter_400Regular"} 
                                        size="md" 
                                        color={selectedPeriod === days ? "#00A8FF" : "$gray700"}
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
                                            <Feather name="check" size={12} color="#FFFFFF" />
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
                            <Text style={styles.cancelButton} >Limpar filtros</Text>
                        </TouchableOpacity>
                    </Modal.Footer>
                </Modal.Content>
            </Modal>

            <VStack flex={1} mt="$4">
                {isLoading && filteredTransactions.length === 0 ? (
                    <VStack flex={1} mt="$4">
                        {[1, 2, 3].map((index) => (
                            <TransactionCardSkeleton key={index} />
                        ))}
                    </VStack>
                ) : filteredTransactions.length === 0 ? (
                    <EmptyTransactions />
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
        width: 86,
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

    // Botão para limpar filtros
    clearFiltersButton: {
        paddingVertical: 4,
        paddingHorizontal: 12,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: Colors.primaryDefault ,
        marginTop: 16,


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

    divider: {
        marginTop: 15,
        width: "100%",
        height: 2,
        backgroundColor: "#f1f1f1",
        borderRadius: 10,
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

