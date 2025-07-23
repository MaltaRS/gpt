import { Fragment, useState } from "react";
import { Keyboard, Pressable, useWindowDimensions, View } from "react-native";
import { useRouter } from "expo-router";

import { HStack, ScrollView, VStack, Text } from "@/gluestackComponents";

import { BaseContainer } from "@/components/BaseContainer";
import { MainTitle } from "@/components/MainTitle";
import { FavoriteCard } from "@/components/tabs/explore/FavoriteCard";
import { SearchInput } from "@/components/tabs/explore/SearchInput";
import { ExploreCard } from "@/components/tabs/explore/ExploreCard";
import { ExploreCardSkeleton } from "@/components/tabs/explore/ExploreCardSkeleton";
import { FavoriteCardSkeleton } from "@/components/tabs/explore/FavoriteCardSkeleton";

import { useNotifications } from "@/hooks/NotificationHook";

import { useTranslation } from "react-i18next";

import Animated, {
    useAnimatedStyle,
    useSharedValue,
    interpolate,
    Extrapolate,
} from "react-native-reanimated";

import {
    useQuery,
    useQueryClient,
    useInfiniteQuery,
} from "@tanstack/react-query";

import { Search } from "lucide-react-native";

import {
    GetMostPopular,
    GetRankingTop10,
} from "@/connection/explore/ExploreConnection";

import { useOnlineUsersStore } from "@/stores/onlineUsersStore";

import { handleFavorite } from "@/utils/favorites";

import LogoDimber from "@/assets/icons/LogoDimber.svg";

function groupInPairs<T>(arr: T[], size: number): T[][] {
    const result = [];
    for (let i = 0; i < arr.length; i += size) {
        result.push(arr.slice(i, i + size));
    }
    return result;
}

const ExploreScreen = () => {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { t } = useTranslation();

    const scrollY = useSharedValue(0);

    const { notificationsCount } = useNotifications();

    const { data: rankingUsers, isLoading: isLoadingRanking } = useQuery({
        queryKey: ["rankingTop10"],
        queryFn: GetRankingTop10,
        refetchInterval: 15 * 60 * 1000, // 15 minutes in milliseconds
    });

    const {
        data: popularData,
        fetchNextPage: fetchNextPopularPage,
        isLoading: isLoadingPopularUsers,
    } = useInfiniteQuery({
        queryKey: ["popularUsers"],
        queryFn: GetMostPopular,
        initialPageParam: 0,
        getNextPageParam: (lastPage) => lastPage.nextPage,
    });

    const popularUsers =
        popularData?.pages.map((page) => page.popularUsers).flat() ?? [];

    const [isSearching, setIsSearching] = useState(false);

    const HEADER_HEIGHT = 310;
    const SCROLL_THRESHOLD = 280;

    const animatedHeaderStyle = useAnimatedStyle(() => {
        const translateY = interpolate(
            scrollY.value,
            [0, SCROLL_THRESHOLD],
            [0, -HEADER_HEIGHT],
            Extrapolate.CLAMP,
        );

        const opacity = interpolate(
            scrollY.value,
            [0, SCROLL_THRESHOLD],
            [1, 0],
            Extrapolate.CLAMP,
        );

        return {
            transform: [{ translateY }],
            opacity,
        };
    });

    const animatedSearchStyle = useAnimatedStyle(() => ({
        transform: [
            {
                translateY: isSearching ? -58 : 0,
            },
        ],
        zIndex: 9999,
    }));

    const [likedIds, setLikedIds] = useState<string[]>([]);

    // const categories: Category[] = [
    //     {
    //         name: "Geral",
    //         filterName: "Geral",
    //     },
    //     {
    //         name: "Beleza",
    //         filterName: "Beleza",
    //     },
    //     {
    //         name: "Tecnologia",
    //         filterName: "Tecnologia",
    //     },
    //     {
    //         name: "Finanças e Investimentos",
    //         filterName: "Finanças e Investimentos",
    //     },
    // ];

    // const [selectedCategory, setSelectedCategory] = useState<string>(
    //     categories[0].filterName,
    // );

    const hasMorePopularUsers =
        popularData?.pages[popularData.pages.length - 1].nextPage !== null;

    const GetPopularUsers = async () => {
        if (!hasMorePopularUsers) return;

        fetchNextPopularPage();
    };

    const HandleLike = async (id: string) => {
        if (likedIds.includes(id)) {
            return;
        }

        setLikedIds((prev) => [...prev, id]);

        const isFavorited = popularUsers?.some(
            (item) => String(item.id) === String(id) && item.isFavorited,
        );

        await handleFavorite({
            id,
            isFavorited: !!isFavorited,
            queryClient,
            onError: () => {
                setLikedIds((prev) => prev.filter((likedId) => likedId !== id));
            },
            onSuccess: () => {
                setLikedIds((prev) => prev.filter((likedId) => likedId !== id));
            },
        });
    };

    const onlineUsers = useOnlineUsersStore((state) => state.onlineUsers);

    const { width } = useWindowDimensions();
    const CARD_GAP = 16; // 16px gap entre os cards
    const NUM_CARDS = 2;
    const CARD_WIDTH = (width - CARD_GAP * (NUM_CARDS - 1) - 32) / NUM_CARDS; // 32 = paddingHorizontal total (16px de cada lado)

    const NUM_ROWS = 2; // 2 linhas verticais
    const groupedUsers = groupInPairs(
        isLoadingPopularUsers ? Array(6).fill(null) : popularUsers,
        NUM_ROWS,
    );

    return (
        <BaseContainer gap="$4">
            <ScrollView
                contentContainerStyle={{
                    flex: 1,
                }}
                showsVerticalScrollIndicator={false}
                scrollEventThrottle={16}
            >
                <MainTitle
                    onPress={() => router.push("/notifications")}
                    notificationsCount={notificationsCount}
                    hide={isSearching}
                    logo={
                        <LogoDimber
                            width={160}
                            height={36}
                            style={{
                                opacity: isSearching ? 0 : 1,
                                zIndex: isSearching ? 0 : 9999,
                            }}
                        />
                    }
                />
                <Animated.View style={[animatedHeaderStyle, { zIndex: 9999 }]}>
                    <Animated.View
                        style={[
                            animatedSearchStyle,
                            {
                                marginTop: isSearching ? 0 : -12,
                                marginBottom: 8,
                            },
                        ]}
                    >
                        <SearchInput
                            isSearching={isSearching}
                            hasFilters={false}
                            onFocus={() => {
                                setIsSearching(true);
                            }}
                            onCancel={() => {
                                Keyboard.dismiss();
                                setIsSearching(false);
                            }}
                        />
                    </Animated.View>
                    {!isSearching && (
                        <Fragment>
                            <VStack mt="$0">
                                {rankingUsers &&
                                rankingUsers?.length !== 0 &&
                                !isLoadingRanking ? (
                                    <Fragment>
                                        <Text
                                            fontFamily="$Inter_700Bold"
                                            fontSize="$lg"
                                            color="$gray800"
                                            lineHeight={28}
                                            letterSpacing={0.2}
                                        >
                                            {t("Highlights")}
                                        </Text>
                                        <ScrollView
                                            style={{
                                                marginTop: 12,
                                                marginBottom: 12,
                                            }}
                                            horizontal
                                            showsHorizontalScrollIndicator={
                                                false
                                            }
                                        >
                                            <HStack gap="$4">
                                                {rankingUsers.map(
                                                    (ranking, index) => {
                                                        const isOnline =
                                                            onlineUsers.includes(
                                                                Number(
                                                                    ranking.user
                                                                        .id,
                                                                ),
                                                            );

                                                        return (
                                                            <FavoriteCard
                                                                key={index}
                                                                name={
                                                                    ranking.user
                                                                        .name
                                                                }
                                                                icon={
                                                                    ranking.user
                                                                        .icon ||
                                                                    ""
                                                                }
                                                                isOnline={
                                                                    isOnline
                                                                }
                                                                onPress={() =>
                                                                    router.push(
                                                                        `/(profile)/${ranking.user.uuid}`,
                                                                    )
                                                                }
                                                                positionRank={
                                                                    ranking.position
                                                                }
                                                            />
                                                        );
                                                    },
                                                )}
                                            </HStack>
                                        </ScrollView>
                                        <Pressable
                                            onPress={() =>
                                                router.push("/(profile)/1234")
                                            }
                                        >
                                            <Text
                                                fontFamily="$Inter_700Bold"
                                                fontSize="$lg"
                                                color="$gray800"
                                                lineHeight={28}
                                            >
                                                {t("Explore Dimber")}
                                            </Text>
                                        </Pressable>
                                    </Fragment>
                                ) : isLoadingRanking ? (
                                    <Fragment>
                                        <Text
                                            pt="$1"
                                            fontFamily="$Inter_700Bold"
                                            fontSize="$lg"
                                            color="$gray800"
                                            lineHeight={28}
                                            letterSpacing={0.2}
                                        >
                                            {t("Highlights")}
                                        </Text>
                                        <ScrollView
                                            horizontal
                                            showsHorizontalScrollIndicator={
                                                false
                                            }
                                        >
                                            <HStack gap="$4">
                                                {Array(4)
                                                    .fill(null)
                                                    .map((_, index) => (
                                                        <FavoriteCardSkeleton
                                                            key={index}
                                                        />
                                                    ))}
                                            </HStack>
                                        </ScrollView>
                                    </Fragment>
                                ) : null}
                            </VStack>
                        </Fragment>
                    )}
                </Animated.View>
                {!isSearching && (
                    <VStack flex={1} mt="$2">
                        {popularUsers.length === 0 && !isLoadingPopularUsers ? (
                            <VStack
                                flex={1}
                                py="$10"
                                alignItems="center"
                                justifyContent="center"
                            >
                                <Search size={24} color="#9CA3AF" />
                                <Text
                                    fontFamily="$heading"
                                    size="lg"
                                    color="#9CA3AF"
                                    fontWeight="$bold"
                                    mt="$4"
                                >
                                    {t("explore.noUsersFound")}
                                </Text>
                            </VStack>
                        ) : (
                            <Animated.FlatList
                                data={groupedUsers}
                                keyExtractor={(_, index) => index.toString()}
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={{
                                    paddingRight: 16,
                                }}
                                ItemSeparatorComponent={() => (
                                    <View style={{ width: CARD_GAP }} />
                                )}
                                renderItem={({ item: pair }) => (
                                    <View
                                        style={{
                                            flexDirection: "column",
                                            justifyContent: "space-between",
                                        }}
                                    >
                                        {pair.map((user, idx) =>
                                            isLoadingPopularUsers ? (
                                                <ExploreCardSkeleton
                                                    key={idx}
                                                    style={{
                                                        width: CARD_WIDTH,
                                                        marginBottom:
                                                            idx === 0
                                                                ? CARD_GAP
                                                                : 0,
                                                    }}
                                                />
                                            ) : (
                                                <ExploreCard
                                                    key={user.uuid}
                                                    id={user.id}
                                                    icon={user.icon || ""}
                                                    name={user.name}
                                                    tags={user.tags ?? []}
                                                    price={user.price ?? 6000}
                                                    isChecked={
                                                        user.isChecked ?? false
                                                    }
                                                    liked={
                                                        user.isFavorited ??
                                                        false
                                                    }
                                                    averageRating={
                                                        (user.averageRating ??
                                                            0) / 2
                                                    }
                                                    ratingCount={
                                                        user.ratingCount ?? 0
                                                    }
                                                    onLike={(id) =>
                                                        HandleLike(id)
                                                    }
                                                    onPress={() =>
                                                        router.push(
                                                            `/(profile)/${user.uuid}`,
                                                        )
                                                    }
                                                    createdAt={user.createdAt}
                                                    style={{
                                                        width: CARD_WIDTH,
                                                        marginBottom:
                                                            idx === 0
                                                                ? CARD_GAP
                                                                : 0,
                                                    }}
                                                />
                                            ),
                                        )}
                                    </View>
                                )}
                                refreshing={
                                    isLoadingPopularUsers &&
                                    popularUsers.length > 0
                                }
                                onRefresh={() => {
                                    queryClient.invalidateQueries({
                                        queryKey: ["popularUsers"],
                                    });
                                    queryClient.invalidateQueries({
                                        queryKey: ["rankingTop10"],
                                    });
                                }}
                                onEndReached={GetPopularUsers}
                                onEndReachedThreshold={0.5}
                            />
                        )}
                    </VStack>
                )}
            </ScrollView>
        </BaseContainer>
    );
};

export default ExploreScreen;
