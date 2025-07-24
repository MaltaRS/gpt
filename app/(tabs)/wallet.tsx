import { TouchableOpacity, StyleSheet } from "react-native";
import { useRouter } from "expo-router";

import { useTranslation } from "react-i18next";

import { useNotifications } from "@/hooks/NotificationHook";
import {
    Text,
    VStack,
    HStack,
    Spinner,
    FlatList,
    Box,
    Pressable,
} from "@/gluestackComponents";

import { useInfiniteQuery } from "@tanstack/react-query";

import { Bell } from "lucide-react-native";

import { findTransactions } from "@/connection/transactions/TransactionConnection";

import {
    TransactionCard,
    TransactionCardSkeleton,
    EmptyTransactions,
} from "@/components/transactions";

import { Ionicons } from "@expo/vector-icons";

import { formatCurrency } from "@/utils/formatters";

import { BaseContainer } from "@/components/BaseContainer";
import TitleInfo from "@/components/utils/TitleInfo";

import { useBalance } from "@/providers/BalanceProvider";
import { Colors } from "@/constants/Colors";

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
                    onPress={() => router.push("/(wallet)/historicbalance")}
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
                    <Text
                        size="xs"
                        fontFamily="Inter_400Regular"
                        color="$gray600"
                    >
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
                        {isBalanceLoading
                            ? "Carregando..."
                            : isBalanceHidden
                              ? "****"
                              : `${formattedBalance}`}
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
                        {isBalanceLoading
                            ? "Carregando..."
                            : isBalanceHidden
                              ? "****"
                              : `${formattedBalance.replaceAll(" ", "")}`}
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
                    onPress={() => router.push(nav as any)}
                >
                    <Ionicons
                        name={iconName}
                        size={28}
                        color={Colors.gray800}
                    />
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
            <HStack alignItems="center" justifyContent="center" gap="50">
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
                    <TitleInfo title={t("wallet.lastTransactions")} />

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

                <VStack flex={1}>
                    {isLoading && transactions.length === 0 ? (
                        <VStack flex={1} mt="$4">
                            {[1, 2, 3, 4].map((index) => (
                                <TransactionCardSkeleton key={index} />
                            ))}
                        </VStack>
                    ) : transactions.length === 0 ? (
                        <EmptyTransactions
                            title="Nenhuma transação encontrada"
                            description=""
                        />
                    ) : (
                        <FlatList
                            data={transactions.slice(0, 6)}
                            keyExtractor={(item: any) =>
                                item.id?.toString() || Math.random().toString()
                            }
                            renderItem={({ item }: { item: any }) => (
                                <TransactionCard transaction={item} />
                            )}
                            onEndReached={fetchMoreTransactions}
                            onEndReachedThreshold={0.5}
                            showsVerticalScrollIndicator={false}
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
            </VStack>
        );
    };

    return (
        <BaseContainer>
            <HStack
                justifyContent="space-between"
                alignItems="center"
                zIndex={3}
            >
                <Text
                    fontSize={26}
                    fontFamily="$Inter_700Bold"
                    color="$gray800"
                >
                    {t("wallet.title")}
                </Text>
                <HStack>
                    <TouchableOpacity onPress={() => toggleBalanceVisibility()}>
                        <Ionicons
                            name={
                                isBalanceHidden
                                    ? "eye-off-outline"
                                    : "eye-outline"
                            }
                            size={24}
                            style={{ marginRight: 24 }}
                            color="$gray900"
                        />
                    </TouchableOpacity>
                    <Pressable
                        style={{ marginRight: 16 }}
                        onPress={() => router.push("/notifications")}
                    >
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
