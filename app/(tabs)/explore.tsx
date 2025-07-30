import { Fragment, useState } from "react";

import { Keyboard, useWindowDimensions, View } from "react-native";

import { useRouter } from "expo-router";

import {
    HStack,
    ScrollView,
    VStack,
    Text,
    Box,
    Pressable,
} from "@/gluestackComponents";

import { ExploreCardSkeleton } from "@/components/tabs/explore/ExploreCardSkeleton";
import FilterTabs, { FilterState } from "@/components/tabs/explore/FilterTabs";
import { CardExplorerGrid } from "@/components/tabs/explore/CardExplorerGrid";
import { SavedCardList } from "@/components/tabs/explore/SavedCardList";
import { FavoriteCard } from "@/components/tabs/explore/FavoriteCard";
import { SearchInput } from "@/components/tabs/explore/SearchInput";
import { ExploreCard } from "@/components/tabs/explore/ExploreCard";
import { BaseContainer } from "@/components/BaseContainer";

import { useNotifications } from "@/hooks/NotificationHook";

import { Bell } from "lucide-react-native";

import { useTranslation } from "react-i18next";

import {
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

import { Search, Grid3X3, List } from "lucide-react-native";

import {
    GetFavorites,
    GetMostPopular,
    GetRankingTop10,
    GetRecentUsers,
} from "@/connection/explore/ExploreConnection";

import { useOnlineUsersStore } from "@/stores/onlineUsersStore";

import { handleFavorite } from "@/utils/favorites";
import { Colors } from "@/constants/Colors";

import LogoDimber from "@/assets/icons/LogoDimber.svg";
import IconLogoDimber from "@/assets/icons/IconLogoDimber.svg";

function groupInPairs<T>(arr: T[], size: number): T[][] {
    const result = [];
    for (let i = 0; i < arr.length; i += size) {
        result.push(arr.slice(i, i + size));
    }
    return result;
}

type ViewMode = "grid" | "list";

const ExploreScreen = () => {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { t } = useTranslation();
    const [activeNavTab, setActiveNavTab] = useState("home");

    const [viewMode, setViewMode] = useState<ViewMode>("grid");

    const scrollY = useSharedValue(0);

    const { notificationsCount } = useNotifications();

    const [activeFiltersCount, setActiveFiltersCount] = useState(1);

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
        queryFn: ({ pageParam }) => GetMostPopular({ pageParam }),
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

    const favoriteUsers = favoriteData?.pages
        ? favoriteData.pages.flatMap((page) => page.favoriteUsers || [])
        : [];

    const handleFiltersChange = (filters: FilterState, activeCount: number) => {
        setCurrentFilters(filters);
        setActiveFiltersCount(activeCount);

        queryClient.invalidateQueries({
            queryKey: ["popularUsers"],
        });
    };

    const { data: rankingUsers, isLoading: isLoadingRanking } = useQuery({
        queryKey: ["rankingTop10"],
        queryFn: GetRankingTop10,
        refetchInterval: 15 * 60 * 1000, // 15 minutes in milliseconds
    });

    const [isSearching, setIsSearching] = useState(false);
    const [likedIds, setLikedIds] = useState<string[]>([]);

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

    type MainTitleProps = {
        title?: string;
        onPressNotifications: () => void;
        onPressSearch: () => void;
        notificationsCount: number;
        hide?: boolean;
        logo?: React.ReactNode;
        iconLogo?: React.ReactNode;
    };

    const MainTitle = ({
        title,
        logo,
        iconLogo,
        onPressNotifications,
        onPressSearch,
        notificationsCount,
        hide,
    }: MainTitleProps) => {
        return (
            <HStack  mb="$2"
                justifyContent="space-between"
                alignItems="flex-end"
                zIndex={3}
            >
                <HStack alignItems="flex-end" gap="$2" >
                    <HStack alignItems="flex-end" gap="6"  >
                       
                         <View marginBottom={-1}>{typeof iconLogo === "string" ? <Text>{iconLogo}</Text> : iconLogo}
                         </View>
                         {typeof logo === "string" ? <Text>{logo}</Text> : logo}

                    </HStack>
                    
                    {title && (
                        <Text
                            fontSize={26}
                            fontFamily="$Inter_700Bold"
                            color={!hide ? "$gray800" : "#00000000"}
                        >
                            {title}
                        </Text>
                    )}
                </HStack>
                <HStack gap="$4">
                    <Pressable onPress={onPressSearch}>
                        <Search size={24} color="black" />
                    </Pressable>
                    <Pressable onPress={onPressNotifications} pr={6}>
                        <Box position="relative">
                            <Bell size={24} color="black" />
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
    const CARD_GAP = 16;
    const NUM_CARDS = 2;
    const CARD_WIDTH = (width - CARD_GAP * (NUM_CARDS - 1) - 32) / NUM_CARDS;

    const ViewModeSelector = () => {
        return (
            <HStack
                gap="$2"
                alignItems="center"
                justifyContent="flex-end"
                mt="-$6"
            >
                <Pressable
                    onPress={() => setViewMode("grid")}
                    style={{
                        padding: 4,
                        borderRadius: 8,
                        backgroundColor:
                            viewMode === "grid" ? "#00A8FF" : "transparent",
                    }}
                >
                    <Grid3X3
                        size={20}
                        color={viewMode === "grid" ? "white" : "#666"}
                    />
                </Pressable>
                <Pressable
                    onPress={() => setViewMode("list")}
                    style={{
                        padding: 4,
                        borderRadius: 8,
                        backgroundColor:
                            viewMode === "list" ? "#00A8FF" : "transparent",
                    }}
                >
                    <List
                        size={20}
                        color={viewMode === "list" ? "white" : "#666"}
                    />
                </Pressable>
            </HStack>
        );
    };

    const NavigationTabs = () => {
        const NavTabButton = ({
            id,
            icon,
            label,
            isActive,
            onPress,
        }: {
            id: string;
            icon?: React.ReactNode;
            label: string;
            isActive: boolean;
            onPress: () => void;
        }) => (
            <Pressable  
                onPress={onPress}
                style={{
                    flex: 1,
                    alignItems: "center",
                    paddingHorizontal: 4,

                }}
            >
                <Text
                    fontSize="$md"
                    lineHeight={16}
                    letterSpacing={-0.2}
                    fontFamily={
                        isActive ? "$Inter_600SemiBold" : "$Inter_400Regular"
                    }
                    color={isActive ? "#00A8FF" : "$gray500"}
                >
                    {label}
                </Text>
                {isActive && (
                    <View
                        style={{
                            bottom: 0,
                            width: "40%",
                            height: 2,
                            backgroundColor: "#00A8FF",
                            borderRadius: 1,
                            marginTop: 8,
                        }}
                    />
                )}
            </Pressable>
        );

        return (
            <VStack mb="-$1">
                <HStack justifyContent="space-between" mr="$2" ml="$2">
                    <NavTabButton
                        id="Destaques"
                        label="Destaques"
                        isActive={activeNavTab === "home"}
                        onPress={() => {
                            setActiveNavTab("home");
                            setIsSearching(false);
                        }}
                    />
                    <NavTabButton
                        id="explore"
                        label="Explorar"
                        isActive={activeNavTab === "explore"}
                        onPress={() => {
                            setActiveNavTab("explore");
                            setIsSearching(false);
                        }}
                    />
                    <NavTabButton
                        id="news"
                        label="Novidades"
                        isActive={activeNavTab === "news"}
                        onPress={() => {
                            setActiveNavTab("news");
                            setIsSearching(false);
                        }}
                    />
                    <NavTabButton
                        id="favorites"
                        label="Favoritos"
                        isActive={activeNavTab === "favorites"}
                        onPress={() => {
                            setActiveNavTab("favorites");
                            setIsSearching(false);
                        }}
                    />
                </HStack>
            </VStack>
        );
    };

    const NUM_ROWS = 2; // 2 linhas verticais
    const groupedUsers = groupInPairs(
        isLoadingPopularUsers ? Array(6).fill(null) : popularUsers,
        NUM_ROWS,
    );

    const renderContent = (): React.ReactElement => {
        return (
            <ScrollView showsVerticalScrollIndicator={false}>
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
                            setActiveNavTab("home");
                        }}
                    />
                ) : activeNavTab === "home" ? (
                    <Fragment>
                        <VStack  mt="$1">
                            {rankingUsers &&
                            rankingUsers?.length !== 0 &&
                            !isLoadingRanking ? (
                                <Fragment>
                                    <Text
                                        fontFamily="$Inter_700Bold"
                                        fontSize="$lg"
                                        color="$gray700"
                                        lineHeight={18}
                                        letterSpacing={0.2}
                                    >
                                        {t("Tops da semana")}
                                    </Text>
                                    <ScrollView
                                        style={{
                                            marginTop: 16,
                                            marginBottom: 0,
                                        }}
                                        horizontal
                                        showsHorizontalScrollIndicator={false}
                                    >
                                        <HStack gap="$4">
                                            {rankingUsers.map(
                                                (ranking, index) => {
                                                    const isOnline =
                                                        onlineUsers.includes(
                                                            Number(
                                                                ranking.user.id,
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
                                                                    .icon || ""
                                                            }
                                                            isOnline={isOnline}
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
                                </Fragment>
                            ) : isLoadingRanking ? (
                                <Fragment>
                                    <Text
                                        pt="$1"
                                        fontFamily="$Inter_700Bold"
                                        fontSize="$lg"
                                        color="$gray700"
                                        lineHeight={18}
                                        letterSpacing={0.2}
                                    >
                                        {t("Mais pesquisadoss")}
                                    </Text>
                                    <ScrollView 
                                        horizontal
                                        showsHorizontalScrollIndicator={false}
                                    >
                                        <HStack gap="$2">
                                            {Array.from(
                                                { length: 3 },
                                                (_, i) => (
                                                    <ExploreCardSkeleton
                                                        key={i}
                                                        style={{
                                                            width: CARD_WIDTH,
                                                        }}
                                                    />
                                                ),
                                            )}
                                        </HStack>
                                    </ScrollView>
                                </Fragment>
                            ) : null}
                        </VStack>

                        <VStack gap="$4" mt="$4">
                            <Text
                                fontFamily="$Inter_700Bold"
                                fontSize="$lg"
                                color="$gray700"
                                lineHeight={18}
                                letterSpacing={0.2}
                            >
                                {t("Mais pesquisados")}
                            </Text>

                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={{ paddingRight: 16}}
                            >
                                <HStack gap="$3">
                                    {isLoadingPopularUsers
                                        ? Array.from({ length: 6 }, (_, i) => (
                                              <ExploreCardSkeleton
                                                  key={i}
                                                  style={{ width: CARD_WIDTH }}
                                              />
                                          ))
                                        : popularUsers.map((user, index) => (
                                              <ExploreCard
                                                  key={index}
                                                  id={user.id.toString()}
                                                  icon={user.icon || ""}
                                                  name={user.name}
                                                  isChecked={
                                                      user.isChecked || false
                                                  }
                                                  tags={user.tags || []}
                                                  price={user.price || ""}
                                                  liked={
                                                      user.isFavorited || false
                                                  }
                                                  averageRating={
                                                      (user.averageRating ??
                                                          0) / 2
                                                  }
                                                  ratingCount={
                                                      user.ratingCount || 0
                                                  }
                                                  createdAt={user.createdAt}
                                                  onLike={HandleLike}
                                                  onPress={() =>
                                                      router.push(
                                                          `/(profile)/${user.uuid}`,
                                                      )
                                                  }
                                                  style={{ width: CARD_WIDTH }}
                                              />
                                          ))}
                                </HStack>
                            </ScrollView>

                            <Text 
                                fontFamily="$Inter_700Bold"
                                fontSize="$lg"
                                color="$gray700"
                                lineHeight={18}
                                letterSpacing={0.2}
                            >
                                {t("Mais rápidos")}
                            </Text>

                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={{ paddingRight: 16, marginBottom: 24 }}
                            >
                                <HStack gap="$3">
                                    {isLoadingPopularUsers
                                        ? Array.from({ length: 6 }, (_, i) => (
                                              <ExploreCardSkeleton
                                                  key={i}
                                                  style={{ width: CARD_WIDTH }}
                                              />
                                          ))
                                        : popularUsers.map((user, index) => (
                                              <ExploreCard
                                                  key={index}
                                                  id={user.id.toString()}
                                                  icon={user.icon || ""}
                                                  name={user.name}
                                                  isChecked={
                                                      user.isChecked || false
                                                  }
                                                  tags={user.tags || []}
                                                  price={user.price || ""}
                                                  liked={
                                                      user.isFavorited || false
                                                  }
                                                  averageRating={
                                                      (user.averageRating ??
                                                          0) / 2
                                                  }
                                                  ratingCount={user.ratingCount}
                                                  createdAt={user.createdAt}
                                                  onLike={HandleLike}
                                                  onPress={() =>
                                                      router.push(
                                                          `/(profile)/${user.uuid}`,
                                                      )
                                                  }
                                                  style={{ width: CARD_WIDTH }}
                                              />
                                          ))}
                                </HStack>
                            </ScrollView>
                        </VStack>
                    </Fragment>
                ) : activeNavTab === "explore" ? (
                    <VStack >
                        <HStack>
                            <FilterTabs onFiltersChange={handleFiltersChange} />
                        </HStack>

                        <ViewModeSelector />

                        {viewMode === "grid" ? (
                            <CardExplorerGrid
                                users={popularUsers.map((user) => ({
                                    ...user,
                                    id: user.id.toString(),
                                    isChecked: user.isChecked || false,
                                    price: Number(user.price) || 0,
                                    isFavorited: user.isFavorited || false,
                                    createdAt: user.createdAt || "",
                                }))}
                                isLoading={isLoadingPopularUsers}
                                onLike={HandleLike}
                                onPress={(uuid: string) =>
                                    router.push(`/(profile)/${uuid}`)
                                }
                                onlineUsers={onlineUsers}
                                hasMore={hasMorePopularUsers}
                                onLoadMore={GetPopularUsers}
                            />
                        ) : (
                            <SavedCardList
                                users={popularUsers.map((user) => ({
                                    ...user,
                                    id: user.id.toString(),
                                    isChecked: user.isChecked || false,
                                    price: Number(user.price) || 0,
                                    isFavorited: user.isFavorited || false,
                                    createdAt: user.createdAt || "",
                                }))}
                                isLoading={isLoadingPopularUsers}
                                onLike={HandleLike}
                                onPress={(uuid: string) =>
                                    router.push(`/(profile)/${uuid}`)
                                }
                                onlineUsers={onlineUsers}
                                hasMore={hasMorePopularUsers}
                                onLoadMore={GetPopularUsers}
                            />
                        )}
                    </VStack>
                ) : activeNavTab === "news" ? (
                    <VStack  gap="$4" >
                        <Text
                            fontFamily="$Inter_700Bold"
                            fontSize="$lg"
                            color="$gray800"
                            lineHeight={18}
                            letterSpacing={0.2}
                        >
                            Novidades do Dimber
                        </Text>
                        <ScrollView showsVerticalScrollIndicator={false}>
                            <VStack >
                                <HStack flexWrap="wrap" gap="$4">
                                    {isLoadingRecentUsers
                                        ? Array.from({ length: 6 }, (_, i) => (
                                              <ExploreCardSkeleton
                                                  key={i}
                                                  style={{ width: CARD_WIDTH }}
                                              />
                                          ))
                                        : recentUsers.map((user, index) => (
                                              <ExploreCard
                                                  key={index}
                                                  id={user.id.toString()}
                                                  icon={user.icon || ""}
                                                  name={user.name}
                                                  isChecked={
                                                      user.isChecked || false
                                                  }
                                                  tags={user.tags || []}
                                                  price={user.price || ""}
                                                  liked={
                                                      user.isFavorited || false
                                                  }
                                                  averageRating={
                                                      (user.averageRating ??
                                                          0) / 2
                                                  }
                                                  ratingCount={user.ratingCount}
                                                  createdAt={user.createdAt}
                                                  onLike={HandleLike}
                                                  onPress={() =>
                                                      router.push(
                                                          `/(profile)/${user.uuid}`,
                                                      )
                                                  }
                                                  style={{ width: CARD_WIDTH }}
                                              />
                                          ))}
                                </HStack>
                            </VStack>
                        </ScrollView>
                    </VStack>
                ) : activeNavTab === "favorites" ? (
                    <VStack gap="$4" >
                        <Text
                            fontFamily="$Inter_700Bold"
                            fontSize="$lg"
                            color="$gray800"
                            lineHeight={18}
                            letterSpacing={0.2}
                        >
                            Meus favoritos
                        </Text>
                        <ScrollView showsVerticalScrollIndicator={false}>
                            <VStack >
                                <HStack flexWrap="wrap" gap="$4">
                                    {isLoadingFavorites
                                        ? Array.from({ length: 6 }, (_, i) => (
                                              <ExploreCardSkeleton
                                                  key={i}
                                                  style={{ width: CARD_WIDTH }}
                                              />
                                          ))
                                        : favoriteUsers?.map((user, index) => (
                                              <ExploreCard
                                                  key={index}
                                                  id={user.id.toString()}
                                                  icon={user.icon || ""}
                                                  name={user.name}
                                                  isChecked={
                                                      user.isChecked || false
                                                  }
                                                  tags={user.tags || []}
                                                  price={user.price || ""}
                                                  liked={
                                                      user.isFavorited || false
                                                  }
                                                  averageRating={
                                                      (user.averageRating ??
                                                          0) / 2
                                                  }
                                                  ratingCount={user.ratingCount}
                                                  createdAt={user.createdAt}
                                                  onLike={HandleLike}
                                                  onPress={() =>
                                                      router.push(
                                                          `/(profile)/${user.uuid}`,
                                                      )
                                                  }
                                                  style={{ width: CARD_WIDTH }}
                                              />
                                          ))}
                                </HStack>
                            </VStack>
                        </ScrollView>
                    </VStack>
                ) : null}
            </ScrollView>
        );
    };

    return (
        <BaseContainer gap="$4">
            <MainTitle
                onPressNotifications={() => router.push("/notifications")}
                onPressSearch={() => {
                    setIsSearching(true);
                    setActiveNavTab("search");
                }}
                notificationsCount={notificationsCount}
                hide={isSearching}
                iconLogo={<IconLogoDimber width={36} height={25} />}
                logo={<LogoDimber width={117} height={28} />}
            />
            <NavigationTabs />
            {renderContent()}
        </BaseContainer>
    );
};

export default ExploreScreen;
