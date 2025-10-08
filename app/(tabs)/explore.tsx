import { Fragment, useState, useCallback } from "react";
import { AlertCircle } from "lucide-react-native";
import {
    Keyboard,
    useWindowDimensions,
    TouchableOpacity,
    StyleSheet,
} from "react-native";
import { Colors, colorVar } from "@/constants/Colors";
import { Title, TabText } from "@/components/typography";
import { useRouter } from "expo-router";
import { Trophy, Compass, Megaphone, Heart } from "lucide-react-native";
import EmptyList from "../../components/ui/EmptyList";

import {
    HStack,
    FlatList,
    VStack,
    Text,
    Box,
    View,
    Pressable,
    Icon,
} from "@/gluestackComponents";

import { FavoriteCardSkeleton } from "@/components/tabs/explore/FavoriteCardSkeleton";
import { ExploreCardSkeleton } from "@/components/tabs/explore/ExploreCardSkeleton";
import FilterTabs, { FilterState } from "@/components/tabs/explore/FilterTabs";
import { ExploreGrid } from "@/components/tabs/explore/ExploreGrid";
import { ExploreList } from "@/components/tabs/explore/ExploreList";
import { FavoriteCard } from "@/components/tabs/explore/FavoriteCard";
import { SearchInput } from "@/components/tabs/explore/SearchInput";
import { ExploreCard } from "@/components/tabs/explore/ExploreCard";

import { BaseContainer } from "@/components/ui/BaseContainer";

import { useNotifications } from "@/hooks/NotificationHook";

import { Bell } from "lucide-react-native";

import { useTranslation } from "react-i18next";

import {
    useQuery,
    useQueryClient,
    useInfiniteQuery,
} from "@tanstack/react-query";

import { Search, Grid3X3, List } from "lucide-react-native";

import {
    GetFavorites,
    GetMostPopular,
    GetRankingTop10,
    GetRecentUsers,
    GetTrendingUsers,
} from "@/connection/explore/ExploreConnection";

import { useOnlineUsersStore } from "@/stores/onlineUsersStore";

import { handleFavorite } from "@/utils/favorites";

import LogoDimber from "@/assets/icons/LogoDimber.svg";
import IconLogoDimber from "@/assets/icons/IconLogoDimber.svg";
import { useToken } from "@gluestack-style/react";

type ViewMode = "grid" | "list";

type RankingUser = {
    user: {
        id: number;
        name: string;
        icon?: string;
        uuid: string;
    };
    position: number;
};

type PopularUser = {
    id: number;
    name: string;
    icon?: string;
    uuid: string;
    gender?: string | null;
    isChecked?: boolean;
    verifiedAt?: string | null;
    tags?: string[];
    price?: string;
    isFavorited?: boolean;
    averageRating?: number;
    ratingCount?: number;
    createdAt?: string;
    gender?: string;
};

const ExploreScreen = () => {
    const [text700, background100] = useToken("colors", ["text700", "background100"]);
    const router = useRouter();
    const queryClient = useQueryClient();
    const { t } = useTranslation();
    const activeColor = useToken("colors", "bluePrimary");
    const idleColor = useToken("colors", "text800");

    const [activeNavTab, setActiveNavTab] = useState("home");

    const [viewMode, setViewMode] = useState<ViewMode>("grid");

    const { notificationsCount } = useNotifications();

    const [currentFilters, setCurrentFilters] = useState<FilterState>({
        country: "BR",
        category: "",
        subcategory: "",
        age: "",
        gender: "",
    });

    const {
        data: popularData,
        fetchNextPage: fetchNextPopularPage,
        isLoading: isLoadingPopularUsers,
    } = useInfiniteQuery({
        queryKey: ["popularUsers", currentFilters],
        queryFn: ({ pageParam }) =>
            GetMostPopular({ pageParam, filters: currentFilters }),
        initialPageParam: 0,
        getNextPageParam: (lastPage) => lastPage.nextPage,
    });

    const {
        data: recentData,
        fetchNextPage: fetchNextRecentPage,
        isLoading: isLoadingRecentUsers,
    } = useInfiniteQuery({
        queryKey: ["recentUsers"],
        queryFn: ({ pageParam }) => GetRecentUsers({ pageParam }),
        initialPageParam: 0,
        getNextPageParam: (lastPage) => lastPage.nextPage,
    });

    const {
        data: trendingData,
        fetchNextPage: fetchNextTrendingPage,
        isLoading: isLoadingTrendingUsers,
    } = useInfiniteQuery({
        queryKey: ["trendingUsers"],
        queryFn: ({ pageParam }) => GetTrendingUsers({ pageParam }),
        initialPageParam: 0,
        getNextPageParam: (lastPage) => lastPage.nextPage,
    });

    const {
        data: favoriteData,
        fetchNextPage: fetchNextFavoritePage,
        isLoading: isLoadingFavorites,
    } = useInfiniteQuery({
        queryKey: ["favoritesUsers"],
        queryFn: ({ pageParam }) => GetFavorites({ pageParam }),
        initialPageParam: 0,
        getNextPageParam: (lastPage) => lastPage.nextPage,
    });

    const popularUsers = popularData?.pages
        ? popularData.pages.flatMap((page) => page.popularUsers || [])
        : [];

    const recentUsers = recentData?.pages
        ? recentData.pages.flatMap((page) => page.recentUsers || [])
        : [];

    const trendingUsers = trendingData?.pages
        ? trendingData.pages.flatMap((page) => page.trendingUsers || [])
        : [];

    const favoriteUsers = favoriteData?.pages
        ? favoriteData.pages.flatMap((page) => page.favoriteUsers || [])
        : [];

    const handleFiltersChange = useCallback(
        (filters: FilterState, activeCount: number) => {
            setCurrentFilters(filters);
        },
        [],
    );

    const { data: rankingUsers, isLoading: isLoadingRanking } = useQuery({
        queryKey: ["rankingTop10"],
        queryFn: GetRankingTop10,
        refetchInterval: 15 * 60 * 1000, // 15 minutes in milliseconds
    });

    const [isSearching, setIsSearching] = useState(false);
    const [isSearchIconActive, setIsSearchIconActive] = useState(false);
    const [likedIds, setLikedIds] = useState<string[]>([]);

    type MainTitleProps = {
        title?: string;
        onPressNotifications: () => void;
        onPressSearch: () => void;
        notificationsCount: number;
        hide?: boolean;
        logo?: React.ReactNode;
        iconLogo?: React.ReactNode;
        isSearchIconActive?: boolean;
    };

    const MainTitle = ({
        title,
        logo,
        iconLogo,
        onPressNotifications,
        onPressSearch,
        notificationsCount,
        hide,
        isSearchIconActive,
    }: MainTitleProps) => {
        return (
            <HStack
                mb="$2"
                justifyContent="space-between"
                alignItems="flex-end"
                zIndex={3}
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
                            color={!hide ? "$background800" : "#00000000"}
                        >
                            {title}
                        </Text>
                    )}
                </HStack>
                <HStack gap="$4" alignItems="center">
                    <Pressable onPress={onPressSearch}>
                    <Icon as={Search} size="xl" 
                          color={
                                isSearchIconActive
                                    ? Colors.primaryDefault
                                    : "black"
                            }color="$background900" />
                    </Pressable>
                    <Pressable onPress={onPressNotifications}>
                        <Box position="relative">
                          <Icon as={Bell} size="xl" color="$background900" />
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
                                    <Text
                                        color="white"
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
    };

    const hasMorePopularUsers =
        popularData?.pages[popularData.pages.length - 1]?.nextPage !== null;

    const hasMoreRecentUsers =
        recentData?.pages[recentData.pages.length - 1]?.nextPage !== null;

    const hasMoreTrendingUsers =
        trendingData?.pages[trendingData.pages.length - 1]?.nextPage !== null;

    const hasMoreFavoriteUsers =
        favoriteData?.pages[favoriteData.pages.length - 1]?.nextPage !== null;

    const GetMorePopularUsers = async () => {
        if (!hasMorePopularUsers) return;
        fetchNextPopularPage();
    };

    const GetMoreRecentUsers = async () => {
        if (!hasMoreRecentUsers) return;
        fetchNextRecentPage();
    };

    const GetMoreTrendingUsers = async () => {
        if (!hasMoreTrendingUsers) return;
        fetchNextTrendingPage();
    };

    const GetMoreFavoriteUsers = async () => {
        if (!hasMoreFavoriteUsers) return;
        fetchNextFavoritePage();
    };

    const HandleLike = async (id: string, newLikedState: boolean) => {
        if (likedIds.includes(id)) {
            return;
        }

        setLikedIds((prev) => [...prev, id]);

        const isFavorited = !newLikedState;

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
    const CARD_GAP = 16;
    const NUM_CARDS = 2;
    const CARD_WIDTH = (width - CARD_GAP * (NUM_CARDS - 1) - 32) / NUM_CARDS;

    const ViewModeSelector = () => {
        return (
            <HStack
                gap="$2"
                alignItems="center"
                justifyContent="flex-end"
                mt="-$10"
            >
                <Pressable
                    onPress={() => setViewMode("grid")}
                    style={{
                        padding: 4,
                        borderRadius: 8,
                        backgroundColor:
                            viewMode === "grid"
                                ? Colors.primaryDefault
                                : "transparent",
                    }}
                >
                    <Grid3X3
                        size={20}
                        color={viewMode === "grid" ? "white" : Colors.gray700}
                    />
                </Pressable>
                <Pressable
                    onPress={() => setViewMode("list")}
                    style={{
                        padding: 4,
                        borderRadius: 8,
                        backgroundColor:
                            viewMode === "list"
                                ? Colors.primaryDefault
                                : "transparent",
                    }}
                >
                    <List
                        size={20}
                        color={viewMode === "list" ? "white" : Colors.gray700}
                    />
                </Pressable>
            </HStack>
        );
    };

    const NavigationTabs = () => {
        const NavTabButton = ({
            label,
            isActive,
            onPress,
            renderIcon,
        }: {
            label: string;
            isActive: boolean;
            onPress: () => void;
            renderIcon?: (active: boolean) => React.ReactNode;
        }) => (
            <Pressable
                borderRadius="$full"
                onPress={onPress}
                bg={isActive ? "$primaryLight" : "$background100"}
                style={{
                    flex: 1, // nÃ£o forÃ§ar largura
                    alignItems: "center",
                    justifyContent: "center",
                    paddingHorizontal: 8,
                    paddingVertical: 8,
                }}
                accessibilityRole="button"
                accessibilityLabel={label}
            >
                <HStack alignItems="center" gap="4">
                    {renderIcon?.(isActive)}
                     <TabText color={isActive ? '$bluePrimary' : "$text800"} numberOfLines={1} >
                        {label}
                    </TabText>
                </HStack>
            </Pressable>
        );

        return (
            <VStack>
                <HStack justifyContent="space-between" gap="$3">
                    <NavTabButton
                        label={t("explorer.highlights")}
                        isActive={activeNavTab === "home"}
                        onPress={() => {
                            setActiveNavTab("home");
                            setIsSearching(false);
                            setIsSearchIconActive(false);
                        }}
                        renderIcon={(active) => (
                            <Trophy
                                size={14}
                                color={
                                    active
                                        ? activeColor
                                        : idleColor
                                }
                            />
                        )}
                    />
                    <NavTabButton
                        label={t("explorer.explore")}
                        isActive={activeNavTab === "explore"}
                        onPress={() => {
                            setActiveNavTab("explore");
                            setIsSearching(false);
                            setIsSearchIconActive(false);
                        }}
                        renderIcon={(active) => (
                            <Compass
                                size={14}
                                color={
                                    active
                                        ? activeColor
                                        : idleColor
                                }
                            />
                        )}
                    />
                    <NavTabButton
                        label={t("explorer.news")}
                        isActive={activeNavTab === "news"}
                        onPress={() => {
                            setActiveNavTab("news");
                            setIsSearching(false);
                            setIsSearchIconActive(false);
                        }}
                        renderIcon={(active) => (
                            <Megaphone
                                size={14}
                                color={
                                    active
                                        ? activeColor
                                        : idleColor
                                }
                            />
                        )}
                    />
                    <NavTabButton
                        label={t("explorer.favorites")}
                        isActive={activeNavTab === "favorites"}
                        onPress={() => {
                            setActiveNavTab("favorites");
                            setIsSearching(false);
                            setIsSearchIconActive(false);
                        }}
                        renderIcon={(active) => (
                            <Heart
                                size={14}
                                color={
                                    active
                                        ? activeColor
                                        : idleColor
                                }
                            />
                        )}
                    />
                </HStack>
            </VStack>
        );
    };

    type EmptyListComponentProps = {
        message?: string;
        title?: string;
        suggestion?: string;
        onPress?: () => void;
    };

    const EmptyListComponent = ({
        message = "",
        title = "",
        suggestion = "",
        onPress,
    }: EmptyListComponentProps) => (
        <Box flex={1} justifyContent="center" alignItems="center" py="$16">
            <VStack space="lg" alignItems="center">
                <Box
                    bg="$background100"
                    borderRadius="$full"
                    p="$4"
                    mb="$2"
                    alignItems="center"
                    justifyContent="center"
                    elevation={0}
                >
                    <Icon as={AlertCircle} size="xl" color={Colors.gray400} />
                </Box>
                <Text size="xl" fontWeight="bold" color="$text500">
                    {title}
                </Text>
                <Text color="$text500" textAlign="center" px="$4">
                    {message}
                </Text>
                <Text
                    color="$text400"
                    fontSize="$sm"
                    textAlign="center"
                    px="$4"
                >
                    {suggestion}
                </Text>
            </VStack>
        </Box>
    );

    const handleMainRefresh = useCallback(async () => {
        await Promise.all([
            queryClient.invalidateQueries({
                queryKey: ["popularUsers", currentFilters],
            }),
            queryClient.invalidateQueries({
                queryKey: ["recentUsers"],
            }),
            queryClient.invalidateQueries({
                queryKey: ["trendingUsers"],
            }),
            queryClient.invalidateQueries({
                queryKey: ["favoritesUsers"],
            }),
            queryClient.invalidateQueries({
                queryKey: ["rankingTop10"],
            }),
        ]);
    }, [currentFilters, queryClient]);

    const isMainRefreshing =
        isLoadingPopularUsers ||
        isLoadingRecentUsers ||
        isLoadingTrendingUsers ||
        isLoadingFavorites ||
        isLoadingRanking;

    const renderContent = (): React.ReactElement => {
        return (
            <FlatList
                data={[{ key: "content" }]}
                refreshing={isMainRefreshing}
                onRefresh={handleMainRefresh}
                renderItem={() => (
                    <Fragment>
                        {isSearching ? (
                            <SearchInput
                                isSearching={isSearching}
                                hasFilters={false}
                                onFocus={() => {
                                    setIsSearching(true);
                                }}
                                onCancel={() => {
                                    Keyboard.dismiss();
                                    setIsSearching(false);
                                    setIsSearchIconActive(false);
                                    setActiveNavTab("home");
                                }}
                                onLike={HandleLike}
                            />
                        ) : activeNavTab === "home" ? (
                            <Fragment>
                                <VStack>
                                    {rankingUsers &&
                                    rankingUsers?.length !== 0 &&
                                    !isLoadingRanking ? (
                                        <Fragment>
                                            <Title>
                                                {t("explorer.weeklyTops")}
                                            </Title>
                                            <FlatList
                                                key={"rankingUsers"}
                                                data={rankingUsers || []}
                                                horizontal
                                                showsHorizontalScrollIndicator={
                                                    false
                                                }
                                                contentContainerStyle={{
                                                    paddingTop: 16,
                                                    paddingBottom: 0,
                                                }}
                                                renderItem={({
                                                    item: ranking,
                                                    index,
                                                }) => {
                                                    const rankingUser =
                                                        ranking as RankingUser;
                                                    const isOnline =
                                                        onlineUsers.includes(
                                                            Number(
                                                                rankingUser.user
                                                                    .id,
                                                            ),
                                                        );

                                                    return (
                                                        <Box
                                                            mr="$4"
                                                            key={index}
                                                        >
                                                            <FavoriteCard
                                                                name={
                                                                    rankingUser
                                                                        .user
                                                                        .name
                                                                }
                                                                icon={
                                                                    rankingUser
                                                                        .user
                                                                        .icon ||
                                                                    ""
                                                                }
                                                                isOnline={
                                                                    isOnline
                                                                }
                                                                onPress={() =>
                                                                    router.push(
                                                                        `/(profile)/${rankingUser.user.uuid}`,
                                                                    )
                                                                }
                                                                positionRank={
                                                                    rankingUser.position
                                                                }
                                                            />
                                                        </Box>
                                                    );
                                                }}
                                            />
                                        </Fragment>
                                    ) : isLoadingRanking ? (
                                        <Fragment>
                                            <Title>
                                                {t("explorer.weeklyTops")}
                                            </Title>
                                            <FlatList
                                                data={Array.from({ length: 6 })}
                                                horizontal
                                                showsHorizontalScrollIndicator={
                                                    false
                                                }
                                                contentContainerStyle={{
                                                    paddingTop: 16,
                                                }}
                                                renderItem={({
                                                    item,
                                                    index,
                                                }) => (
                                                    <Box mr="$4" key={index}>
                                                        <FavoriteCardSkeleton />
                                                    </Box>
                                                )}
                                            />
                                        </Fragment>
                                    ) : null}
                                </VStack>

                                <VStack gap="$4" mt="$3">
                                    <HStack
                                        w="$full"
                                        alignItems="center"
                                        justifyContent="space-between"
                                    >
                                        <Title>
                                            {t("explorer.mostSearched")}
                                        </Title>
                                        <Pressable
                                            backgroundColor="$background100"
                                            onPress={() => {
                                                setActiveNavTab("explore");
                                                setIsSearching(false);
                                                setIsSearchIconActive(false);
                                            }}
                                            accessibilityRole="button"
                                            style={styles.pillButton}
                                            
                                        >
                                            <TabText px="$1">
                                                {t("wallet.viewAll")}
                                            </TabText>
                                        </Pressable>
                                    </HStack>

                                    <FlatList
                                        key={"mostPopularUsers"}
                                        data={
                                            isLoadingPopularUsers &&
                                            popularUsers.length === 0
                                                ? Array.from({ length: 6 })
                                                : popularUsers
                                        }
                                        horizontal
                                        showsHorizontalScrollIndicator={false}
                                        contentContainerStyle={{
                                            paddingRight: 16,
                                        }}
                                        ListEmptyComponent={
                                            !isLoadingPopularUsers &&
                                            popularUsers.length === 0 ? (
                                                <EmptyList
                                                    message={t(
                                                        "explorer.noUserFoundWithFilter",
                                                    )}
                                                    // onPress={() => { /* abrir filtros ou refazer busca */ }}
                                                />
                                            ) : null
                                        }
                                        refreshing={
                                            isLoadingPopularUsers &&
                                            popularUsers.length > 0
                                        }
                                        onRefresh={() => {
                                            queryClient.invalidateQueries({
                                                queryKey: [
                                                    "popularUsers",
                                                    currentFilters,
                                                ],
                                            });
                                        }}
                                        onEndReached={GetMorePopularUsers}
                                        onEndReachedThreshold={0.5}
                                        renderItem={({ item: user, index }) => {
                                            const popularUser =
                                                user as PopularUser;

                                            const isOnline =
                                                onlineUsers.includes(
                                                    Number(
                                                        popularUser?.id ?? 0,
                                                    ),
                                                );

                                            return (
                                                <Box mr="$3" key={index}>
                                                    {isLoadingPopularUsers &&
                                                    popularUsers.length ===
                                                        0 ? (
                                                        <ExploreCardSkeleton
                                                            style={{
                                                                width: CARD_WIDTH,
                                                                marginLeft: 4,
                                                                marginBottom: 16,
                                                            }}
                                                        />
                                                    ) : (
                                                        <ExploreCard
                                                            id={popularUser.id.toString()}
                                                            icon={
                                                                popularUser.icon ||
                                                                ""
                                                            }
                                                            name={
                                                                popularUser.name
                                                            }
                                                            isOnline={isOnline}
                                                            verifiedAt={
                                                                popularUser.verifiedAt
                                                            }
                                                            tags={
                                                                popularUser.tags ||
                                                                []
                                                            }
                                                            gender={
                                                                popularUser.gender as
                                                                    | "MALE"
                                                                    | "FEMALE"
                                                            }
                                                            price={
                                                                popularUser.price ||
                                                                ""
                                                            }
                                                            liked={
                                                                popularUser.isFavorited ||
                                                                false
                                                            }
                                                            averageRating={
                                                                (popularUser.averageRating ??
                                                                    0) / 2
                                                            }
                                                            ratingCount={
                                                                popularUser.ratingCount ||
                                                                0
                                                            }
                                                            gender={
                                                                popularUser.gender
                                                             
                                                            }
                                                            createdAt={
                                                                popularUser.createdAt
                                                            }
                                                            onLike={HandleLike}
                                                            onPress={() => {
                                                                router.push(
                                                                    `/(profile)/${popularUser.uuid}`,
                                                                );
                                                            }}
                                                            style={{
                                                                width: CARD_WIDTH,
                                                                marginLeft: 4,
                                                                marginBottom: 16,
                                                            }}
                                                        />
                                                    )}
                                                </Box>
                                            );
                                        }}
                                    />

                                    <HStack
                                        mt="-$4"
                                        w="$full"
                                        alignItems="center"
                                        justifyContent="space-between"
                                    >
                                        <Title>
                                            {t("explorer.trendingOnDimber")}
                                        </Title>
                                        <Pressable
                                            backgroundColor="$background100"
                                            onPress={() => {
                                                setActiveNavTab("explore");
                                                setIsSearching(false);
                                                setIsSearchIconActive(false);
                                            }}
                                            accessibilityRole="button"
                                            style={styles.pillButton}
                                        >
                                            <TabText px="$1">
                                                {t("wallet.viewAll")}
                                            </TabText>
                                        </Pressable>
                                    </HStack>

                                    <FlatList
                                        key={"trendingUsers"}
                                        data={
                                            isLoadingTrendingUsers &&
                                            trendingUsers.length === 0
                                                ? Array.from({ length: 6 })
                                                : trendingUsers
                                        }
                                        horizontal
                                        showsHorizontalScrollIndicator={false}
                                        contentContainerStyle={{
                                            paddingRight: 16,
                                            marginBottom: 24,
                                        }}
                                        ListEmptyComponent={
                                            !isLoadingTrendingUsers &&
                                            trendingUsers.length === 0 ? (
                                                <EmptyListComponent
                                                    message={t(
                                                        "explorer.noUserFoundWithFilter",
                                                    )}
                                                    onPress={() => {}}
                                                />
                                            ) : null
                                        }
                                        refreshing={
                                            isLoadingTrendingUsers &&
                                            trendingUsers.length > 0
                                        }
                                        onRefresh={() => {
                                            queryClient.invalidateQueries({
                                                queryKey: ["trendingUsers"],
                                            });
                                        }}
                                        onEndReached={GetMoreTrendingUsers}
                                        onEndReachedThreshold={0.5}
                                        renderItem={({ item: user, index }) => {
                                            const popularUser =
                                                user as PopularUser;

                                            const isOnline =
                                                onlineUsers.includes(
                                                    Number(
                                                        popularUser?.id ?? 0,
                                                    ),
                                                );

                                            return (
                                                <Box mr="$3" key={index}>
                                                    {isLoadingTrendingUsers &&
                                                    trendingUsers.length ===
                                                        0 ? (
                                                        <ExploreCardSkeleton
                                                            style={{
                                                                width: CARD_WIDTH,
                                                                marginLeft: 4,
                                                            }}
                                                        />
                                                    ) : (
                                                        <ExploreCard
                                                            id={popularUser.id.toString()}
                                                            icon={
                                                                popularUser.icon ||
                                                                ""
                                                            }
                                                            name={
                                                                popularUser.name
                                                            }
                                                            isOnline={isOnline}
                                                            verifiedAt={
                                                                popularUser.verifiedAt
                                                            }
                                                            tags={
                                                                popularUser.tags ||
                                                                []
                                                            }
                                                            price={
                                                                popularUser.price ||
                                                                ""
                                                            }
                                                            gender={
                                                                popularUser.gender as
                                                                    | "MALE"
                                                                    | "FEMALE"
                                                            }
                                                            liked={
                                                                popularUser.isFavorited ||
                                                                false
                                                            }
                                                            averageRating={
                                                                (popularUser.averageRating ??
                                                                    0) / 2
                                                            }
                                                            ratingCount={
                                                                popularUser.ratingCount ||
                                                                0
                                                            }
                                                            createdAt={
                                                                popularUser.createdAt
                                                            }
                                                            gender={
                                                                popularUser.gender 
                                                            }
                                                            onLike={HandleLike}
                                                            onPress={() =>
                                                                router.push(
                                                                    `/(profile)/${popularUser.uuid}`,
                                                                )
                                                            }
                                                            style={{
                                                                width: CARD_WIDTH,
                                                                marginLeft: 4,
                                                            }}
                                                        />
                                                    )}
                                                </Box>
                                            );
                                        }}
                                    />
                                </VStack>
                            </Fragment>
                        ) : activeNavTab === "explore" ? (
                            <VStack gap="$4">
                                <HStack>
                                    <FilterTabs
                                        onFiltersChange={handleFiltersChange}
                                    />
                                </HStack>
                                <ViewModeSelector />
                                {!isLoadingPopularUsers &&
                                popularUsers.length === 0 ? (
                                    <EmptyList
                                        message={t(
                                            "explorer.noUserFoundWithFilter",
                                        )}
                                    />
                                ) : viewMode === "grid" ? (
                                    <ExploreGrid
                                        users={popularUsers.map((user) => ({
                                            ...user,
                                            id: user.id.toString(),
                                            price: Number(user.price) || 0,
                                            isFavorited:
                                                user.isFavorited || false,
                                            createdAt: user.createdAt || "",
                                            verifiedAt: user.verifiedAt ?? null,
                                            gender: user.gender,
                                        }))}
                                        isLoading={isLoadingPopularUsers}
                                        onLike={HandleLike}
                                        onPress={(uuid: string) =>
                                            router.push(`/(profile)/${uuid}`)
                                        }
                                        hasMore={hasMorePopularUsers}
                                        onLoadMore={GetMorePopularUsers}
                                    />
                                ) : (
                                    <ExploreList
                                        users={popularUsers.map((user) => ({
                                            ...user,
                                            id: user.id.toString(),
                                            price: Number(user.price) || 0,
                                            isFavorited:
                                                user.isFavorited || false,
                                            createdAt: user.createdAt || "",
                                            icon: user.icon || "",
                                            tags: user.tags || [],
                                            gender: user.gender,
                                            liked: user.isFavorited || false,
                                            gender:
                                                (user.gender as
                                                    | "MALE"
                                                    | "FEMALE") ?? "MALE",
                                            onLike: HandleLike,
                                            verifiedAt: user.verifiedAt ?? null,
                                        }))}
                                        isLoading={isLoadingPopularUsers}
                                        HandleUserSelect={(user: any) =>
                                            router.push(
                                                `/(profile)/${user.uuid}`,
                                            )
                                        }
                                        hasMore={hasMorePopularUsers}
                                        onLoadMore={GetMorePopularUsers}
                                    />
                                )}
                            </VStack>
                        ) : activeNavTab === "news" ? (
                            <VStack gap="$4">
                                <Title> {t("explorer.dimberNews")}</Title>
                                <FlatList
                                    px={3}
                                    key={"recentUsers"}
                                    data={
                                        isLoadingRecentUsers &&
                                        recentUsers.length === 0
                                            ? Array.from({ length: 6 })
                                            : recentUsers
                                    }
                                    showsVerticalScrollIndicator={false}
                                    numColumns={2}
                                    columnWrapperStyle={{
                                        gap: 16,
                                        marginBottom: 16,
                                    }}
                                    ListEmptyComponent={
                                        !isLoadingRecentUsers &&
                                        recentUsers.length === 0 ? (
                                            <EmptyList
                                                title={t("explorer.dimberNews")}
                                                message={t(
                                                    "explorer.noNewsYet",
                                                )}
                                                suggestion={t(
                                                    "explorer.comeBackForUpdates",
                                                )}
                                                iconComponent={Megaphone}
                                            />
                                        ) : null
                                    }
                                    refreshing={
                                        isLoadingRecentUsers &&
                                        recentUsers.length > 0
                                    }
                                    onRefresh={() => {
                                        queryClient.invalidateQueries({
                                            queryKey: ["recentUsers"],
                                        });
                                    }}
                                    onEndReached={GetMoreRecentUsers}
                                    onEndReachedThreshold={0.5}
                                    renderItem={({ item: user, index }) => {
                                        const popularUser = user as PopularUser;
                                        return (
                                            <Box
                                                key={index}
                                                style={{ width: CARD_WIDTH }}
                                            >
                                                {isLoadingRecentUsers &&
                                                recentUsers.length === 0 ? (
                                                    <ExploreCardSkeleton
                                                        style={{
                                                            width: CARD_WIDTH,
                                                        }}
                                                    />
                                                ) : (
                                                    <ExploreCard
                                                        id={popularUser.id.toString()}
                                                        icon={
                                                            popularUser.icon ||
                                                            ""
                                                        }
                                                        name={popularUser.name}
                                                        isChecked={
                                                            popularUser.isChecked ||
                                                            false
                                                        }
                                                        verifiedAt={
                                                            popularUser.verifiedAt
                                                        }
                                                        tags={
                                                            popularUser.tags ||
                                                            []
                                                        }
                                                        price={
                                                            popularUser.price ||
                                                            ""
                                                        }
                                                        liked={
                                                            popularUser.isFavorited ||
                                                            false
                                                        }
                                                        gender={
                                                            (popularUser.gender as
                                                                | "MALE"
                                                                | "FEMALE") ??
                                                            "MALE"
                                                        }
                                                        averageRating={
                                                            (popularUser.averageRating ??
                                                                0) / 2
                                                        }
                                                        ratingCount={
                                                            popularUser.ratingCount ||
                                                            0
                                                        }
                                                        createdAt={
                                                            popularUser.createdAt
                                                        }
                                                        gender={
                                                            popularUser.gender 
                                                        }
                                                        onLike={HandleLike}
                                                        onPress={() =>
                                                            router.push(
                                                                `/(profile)/${popularUser.uuid}`,
                                                            )
                                                        }
                                                        style={{
                                                            width: CARD_WIDTH,
                                                        }}
                                                    />
                                                )}
                                            </Box>
                                        );
                                    }}
                                />
                            </VStack>
                        ) : activeNavTab === "favorites" ? (
                            <VStack gap="$4">
                                <Title>{t("explorer.myFavorites")}</Title>
                                <FlatList
                                    px={3}
                                    data={
                                        isLoadingFavorites &&
                                        favoriteUsers.length === 0
                                            ? Array.from({ length: 6 })
                                            : favoriteUsers
                                    }
                                    showsVerticalScrollIndicator={false}
                                    numColumns={2}
                                    columnWrapperStyle={{
                                        gap: 16,
                                        marginBottom: 16,
                                    }}
                                    ListEmptyComponent={
                                        !isLoadingFavorites &&
                                        favoriteUsers.length === 0 ? (
                                            <EmptyList
                                                title={t(
                                                    "explorer.userNotFound",
                                                )}
                                                suggestion={t(
                                                    "explorer.favoriteUsersToAppear",
                                                )}
                                                iconComponent={AlertCircle}
                                            />
                                        ) : null
                                    }
                                    refreshing={
                                        isLoadingFavorites &&
                                        favoriteUsers.length > 0
                                    }
                                    onRefresh={() => {
                                        queryClient.invalidateQueries({
                                            queryKey: ["favoritesUsers"],
                                        });
                                    }}
                                    onEndReached={GetMoreFavoriteUsers}
                                    onEndReachedThreshold={0.5}
                                    renderItem={({ item: user, index }) => {
                                        const popularUser = user as PopularUser;

                                        const isOnline = onlineUsers.includes(
                                            Number(popularUser?.id ?? 0),
                                        );

                                        return (
                                            <Box
                                                key={index}
                                                style={{ width: CARD_WIDTH }}
                                            >
                                                {isLoadingFavorites &&
                                                favoriteUsers.length === 0 ? (
                                                    <ExploreCardSkeleton
                                                        style={{
                                                            width: CARD_WIDTH,
                                                        }}
                                                    />
                                                ) : (
                                                    <ExploreCard
                                                        id={popularUser.id.toString()}
                                                        icon={
                                                            popularUser.icon ||
                                                            ""
                                                        }
                                                        name={popularUser.name}
                                                        isChecked={
                                                            popularUser.isChecked ||
                                                            false
                                                        }
                                                        verifiedAt={
                                                            popularUser.verifiedAt
                                                        }
                                                        tags={
                                                            popularUser.tags ||
                                                            []
                                                        }
                                                        price={
                                                            popularUser.price ||
                                                            ""
                                                        }
                                                        liked={
                                                            popularUser.isFavorited ||
                                                            false
                                                        }
                                                        isOnline={isOnline}
                                                        averageRating={
                                                            (popularUser.averageRating ??
                                                                0) / 2
                                                        }
                                                        ratingCount={
                                                            popularUser.ratingCount ||
                                                            0
                                                        }
                                                        gender={
                                                            (popularUser.gender as
                                                                | "MALE"
                                                                | "FEMALE") ??
                                                            "MALE"
                                                        }
                                                        createdAt={
                                                            popularUser.createdAt
                                                        }
                                                        gender={
                                                            popularUser.gender 
                                                        }
                                                        onLike={HandleLike}
                                                        onPress={() =>
                                                            router.push(
                                                                `/(profile)/${popularUser.uuid}`,
                                                            )
                                                        }
                                                        style={{
                                                            width: CARD_WIDTH,
                                                        }}
                                                    />
                                                )}
                                            </Box>
                                        );
                                    }}
                                />
                            </VStack>
                        ) : null}
                    </Fragment>
                )}
                showsVerticalScrollIndicator={false}
            />
        );
    };

    return (
        <BaseContainer gap="$4" disableBottomSafePadding={true}>
            <MainTitle
                onPressNotifications={() => router.push("/notifications")}
                onPressSearch={() => {
                    setIsSearching(true);
                    setIsSearchIconActive(true);
                    setActiveNavTab("search");
                }}
                notificationsCount={notificationsCount}
                hide={isSearching}
                iconLogo={<IconLogoDimber width={36} height={25} />}
                logo={
                    <LogoDimber
                        width={117}
                        height={28}
                        style={{ color: "#00a8ff" }}
                    />
                }
                isSearchIconActive={isSearchIconActive}
            />
            <NavigationTabs />
            {renderContent()}
        </BaseContainer>
    );
};

export default ExploreScreen;

const styles = StyleSheet.create({
    pillButton: {
        alignItems: "center",
        justifyContent: "center",
        padding: 6,
        borderRadius: 16,
    },
});