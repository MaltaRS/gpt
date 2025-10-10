import { Fragment, useState, useCallback } from "react";
import { Keyboard, useWindowDimensions, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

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

import {
  AlertCircle,
  Trophy,
  Compass,
  Megaphone,
  Heart,
  Search as SearchIcon,
  Grid3X3,
  List,
  Bell,
} from "lucide-react-native";

import EmptyList from "@/components/ui/EmptyList";
import { FavoriteCardSkeleton } from "@/components/tabs/explore/FavoriteCardSkeleton";
import { ExploreCardSkeleton } from "@/components/tabs/explore/ExploreCardSkeleton";
import FilterTabs, { FilterState } from "@/components/tabs/explore/FilterTabs";
import { ExploreGrid } from "@/components/tabs/explore/ExploreGrid";
import { ExploreList } from "@/components/tabs/explore/ExploreList";
import { FavoriteCard } from "@/components/tabs/explore/FavoriteCard";
import { SearchInput } from "@/components/tabs/explore/SearchInput";
import { ExploreCard } from "@/components/tabs/explore/ExploreCard";
import { BaseContainer } from "@/components/ui/BaseContainer";
import { Title, TabText } from "@/components/typography";

import {
  useQuery,
  useQueryClient,
  useInfiniteQuery,
} from "@tanstack/react-query";

import {
  GetFavorites,
  GetMostPopular,
  GetRankingTop10,
  GetRecentUsers,
  GetTrendingUsers,
} from "@/connection/explore/ExploreConnection";

import { useOnlineUsersStore } from "@/stores/onlineUsersStore";
import { handleFavorite } from "@/utils/favorites";
import { useNotifications } from "@/hooks/NotificationHook"; 

import LogoDimber from "@/assets/icons/LogoDimber.svg";
import IconLogoDimber from "@/assets/icons/IconLogoDimber.svg";

type ViewMode = "grid" | "list";

type RankingUser = {
  user: { id: number; name: string; icon?: string; uuid: string };
  position: number;
};

type PopularUser = {
  id: number;
  name: string;
  icon?: string;
  uuid: string;
  gender?: string | null;
  pronouns?: string | null;
  isChecked?: boolean;
  verifiedAt?: string | null;
  tags?: string[];
  price?: string;
  isFavorited?: boolean;
  averageRating?: number;
  ratingCount?: number;
  createdAt?: string;
};

const ExploreScreen = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const { notificationsCount } = useNotifications(); // ✅ hook no topo, sem await/import dinâmico

  const [activeNavTab, setActiveNavTab] = useState("home");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [isSearching, setIsSearching] = useState(false);
  const [isSearchIconActive, setIsSearchIconActive] = useState(false);
  const [likedIds, setLikedIds] = useState<string[]>([]);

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

  const popularUsers =
    popularData?.pages?.flatMap((p) => p.popularUsers || []) ?? [];
  const recentUsers =
    recentData?.pages?.flatMap((p) => p.recentUsers || []) ?? [];
  const trendingUsers =
    trendingData?.pages?.flatMap((p) => p.trendingUsers || []) ?? [];
  const favoriteUsers =
    favoriteData?.pages?.flatMap((p) => p.favoriteUsers || []) ?? [];

  const { data: rankingUsers, isLoading: isLoadingRanking } = useQuery({
    queryKey: ["rankingTop10"],
    queryFn: GetRankingTop10,
    refetchInterval: 15 * 60 * 1000,
  });

  const onlineUsers = useOnlineUsersStore((s) => s.onlineUsers);

  const { width } = useWindowDimensions();
  const CARD_GAP = 16;
  const NUM_CARDS = 2;
  const CARD_WIDTH = (width - CARD_GAP * (NUM_CARDS - 1) - 32) / NUM_CARDS;

  const handleFiltersChange = useCallback(
    (filters: FilterState) => setCurrentFilters(filters),
    [],
  );

  // ---------- UI blocks ----------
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
  }: MainTitleProps) => (
    <HStack mb="$2" justifyContent="space-between" alignItems="flex-end" zIndex={3}>
      <HStack alignItems="flex-end" gap="$2">
        <HStack alignItems="flex-end" gap="$2">
          <View style={{ marginBottom: -1 }}>
            {typeof iconLogo === "string" ? <Text>{iconLogo}</Text> : iconLogo}
          </View>
          {typeof logo === "string" ? <Text>{logo}</Text> : logo}
        </HStack>

        {title && (
          <Text
            fontSize={26}
            fontFamily="$Inter_700Bold"
            color="$background800"
            style={{ opacity: hide ? 0 : 1 }} 
          >
            {title}
          </Text>
        )}
      </HStack>

      <HStack gap="$4" alignItems="center">
        <Pressable onPress={onPressSearch}>
          <Icon
            as={SearchIcon}
            size="xl"
            color={isSearchIconActive ? "$primaryDefault" : "$text800"}
          />
        </Pressable>

        <Pressable onPress={onPressNotifications}>
          <Box position="relative">
            <Icon as={Bell} size="xl" color="$text800" />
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
                <Text color="$text0" fontSize={10} fontWeight="$bold">
                  {notificationsCount > 9 ? "9+" : notificationsCount}
                </Text>
              </Box>
            )}
          </Box>
        </Pressable>
      </HStack>
    </HStack>
  );

  const ViewModeSelector = () => (
    <HStack gap="$2" alignItems="center" justifyContent="flex-end" mt="-$10">
      <Pressable
        onPress={() => setViewMode("grid")}
        px="$1.5"
        py="$1"
        borderRadius="$md"
        bg={viewMode === "grid" ? "$primaryDefault" : "transparent"}
      >
        <Icon as={Grid3X3} size="md" color={viewMode === "grid" ? "$text0" : "$text700"} />
      </Pressable>
      <Pressable
        onPress={() => setViewMode("list")}
        px="$1.5"
        py="$1"
        borderRadius="$md"
        bg={viewMode === "list" ? "$primaryDefault" : "transparent"}
      >
        <Icon as={List} size="md" color={viewMode === "list" ? "$text0" : "$text700"} />
      </Pressable>
    </HStack>
  );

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
        style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 8, paddingVertical: 8 }}
        accessibilityRole="button"
        accessibilityLabel={label}
      >
        <HStack alignItems="center" gap="$1.5">
          {renderIcon?.(isActive)}
          <TabText color={isActive ? "$bluePrimary" : "$text800"} numberOfLines={1} fontFamily="$Inter_500Medium">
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
            onPress={() => { setActiveNavTab("home"); setIsSearching(false); setIsSearchIconActive(false); }}
            renderIcon={(active) => <Icon as={Trophy} size="xs" color={active ? "$bluePrimary" : "$text800"} />}
          />
          <NavTabButton
            label={t("explorer.explore")}
            isActive={activeNavTab === "explore"}
            onPress={() => { setActiveNavTab("explore"); setIsSearching(false); setIsSearchIconActive(false); }}
            renderIcon={(active) => <Icon as={Compass} size="xs" color={active ? "$bluePrimary" : "$text800"} />}
          />
          <NavTabButton
            label={t("explorer.news")}
            isActive={activeNavTab === "news"}
            onPress={() => { setActiveNavTab("news"); setIsSearching(false); setIsSearchIconActive(false); }}
            renderIcon={(active) => <Icon as={Megaphone} size="xs" color={active ? "$bluePrimary" : "$text800"} />}
          />
          <NavTabButton
            label={t("explorer.favorites")}
            isActive={activeNavTab === "favorites"}
            onPress={() => { setActiveNavTab("favorites"); setIsSearching(false); setIsSearchIconActive(false); }}
            renderIcon={(active) => <Icon as={Heart} size="xs" color={active ? "$bluePrimary" : "$text800"} />}
          />
        </HStack>
      </VStack>
    );
  };

  const EmptyListComponent = ({
    message = "",
    title = "",
    suggestion = "",
  }: { message?: string; title?: string; suggestion?: string }) => (
    <Box flex={1} justifyContent="center" alignItems="center" py="$16">
      <VStack space="lg" alignItems="center">
        <Box bg="$background100" borderRadius="$full" p="$4" mb="$2" alignItems="center" justifyContent="center" elevation={0}>
          <Icon as={AlertCircle} size="xl" color="$text400" />
        </Box>
        <Text size="xl" fontWeight="$bold" color="$text500">{title}</Text>
        <Text color="$text500" textAlign="center" px="$4">{message}</Text>
        <Text color="$text400" fontSize="$sm" textAlign="center" px="$4">{suggestion}</Text>
      </VStack>
    </Box>
  );

  // ---------- paginação ----------
  const hasMorePopularUsers = popularData?.pages?.at(-1)?.nextPage !== null;
  const hasMoreRecentUsers = recentData?.pages?.at(-1)?.nextPage !== null;
  const hasMoreTrendingUsers = trendingData?.pages?.at(-1)?.nextPage !== null;
  const hasMoreFavoriteUsers = favoriteData?.pages?.at(-1)?.nextPage !== null;

  const GetMorePopularUsers = () => { if (hasMorePopularUsers) fetchNextPopularPage(); };
  const GetMoreRecentUsers = () => { if (hasMoreRecentUsers) fetchNextRecentPage(); };
  const GetMoreTrendingUsers = () => { if (hasMoreTrendingUsers) fetchNextTrendingPage(); };
  const GetMoreFavoriteUsers = () => { if (hasMoreFavoriteUsers) fetchNextFavoritePage(); };

  // ---------- like ----------
  const HandleLike = async (id: string, newLikedState: boolean) => {
    if (likedIds.includes(id)) return;
    setLikedIds((prev) => [...prev, id]);
    const isFavorited = !newLikedState;

    await handleFavorite({
      id,
      isFavorited: !!isFavorited,
      queryClient,
      onError: () => setLikedIds((prev) => prev.filter((x) => x !== id)),
      onSuccess: () => setLikedIds((prev) => prev.filter((x) => x !== id)),
    });
  };

  // ---------- refresh ----------
  const handleMainRefresh = useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["popularUsers", currentFilters] }),
      queryClient.invalidateQueries({ queryKey: ["recentUsers"] }),
      queryClient.invalidateQueries({ queryKey: ["trendingUsers"] }),
      queryClient.invalidateQueries({ queryKey: ["favoritesUsers"] }),
      queryClient.invalidateQueries({ queryKey: ["rankingTop10"] }),
    ]);
  }, [currentFilters, queryClient]);

  const isMainRefreshing =
    isLoadingPopularUsers ||
    isLoadingRecentUsers ||
    isLoadingTrendingUsers ||
    isLoadingFavorites ||
    isLoadingRanking;

  // ---------- conteúdo ----------
  const renderContent = (): React.ReactElement => (
    <FlatList
      data={[{ key: "content" }]}
      refreshing={isMainRefreshing}
      onRefresh={handleMainRefresh}
      showsVerticalScrollIndicator={false}
      renderItem={() => (
        <Fragment>
          {isSearching ? (
            <SearchInput
              isSearching={isSearching}
              hasFilters={false}
              onFocus={() => setIsSearching(true)}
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
                {rankingUsers && rankingUsers.length !== 0 && !isLoadingRanking ? (
                  <Fragment>
                    <Title>{t("explorer.weeklyTops")}</Title>
                    <FlatList
                      key={"rankingUsers"}
                      data={rankingUsers || []}
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={{ paddingTop: 16, paddingBottom: 0 }}
                      renderItem={({ item: ranking, index }) => {
                        const r = ranking as RankingUser;
                        const isOnline = onlineUsers.includes(Number(r.user.id));
                        return (
                          <Box mr="$4" key={index}>
                            <FavoriteCard
                              name={r.user.name}
                              icon={r.user.icon || ""}
                              isOnline={isOnline}
                              onPress={() => router.push(`/(profile)/${r.user.uuid}`)}
                              positionRank={r.position}
                            />
                          </Box>
                        );
                      }}
                    />
                  </Fragment>
                ) : isLoadingRanking ? (
                  <Fragment>
                    <Title>{t("explorer.weeklyTops")}</Title>
                    <FlatList
                      data={Array.from({ length: 6 })}
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={{ paddingTop: 16 }}
                      renderItem={({ index }) => (
                        <Box mr="$4" key={index}>
                          <FavoriteCardSkeleton />
                        </Box>
                      )}
                    />
                  </Fragment>
                ) : null}
              </VStack>

              <VStack gap="$4" mt="$3">
                <HStack w="$full" alignItems="center" justifyContent="space-between">
                  <Title>{t("explorer.mostSearched")}</Title>
                  <Pressable
                    backgroundColor="$background100"
                    onPress={() => { setActiveNavTab("explore"); setIsSearching(false); setIsSearchIconActive(false); }}
                    accessibilityRole="button"
                    style={styles.pillButton}
                  >
                    <TabText px="$1" fontFamily="$Inter_600SemiBold" color="$text800">
                      {t("wallet.viewAll")}
                    </TabText>
                  </Pressable>
                </HStack>

                <FlatList
                  key={"mostPopularUsers"}
                  data={isLoadingPopularUsers && popularUsers.length === 0 ? Array.from({ length: 6 }) : popularUsers}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingRight: 16 }}
                  ListEmptyComponent={
                    !isLoadingPopularUsers && popularUsers.length === 0 ? (
                      <EmptyList message={t("explorer.noUserFoundWithFilter")} />
                    ) : null
                  }
                  refreshing={isLoadingPopularUsers && popularUsers.length > 0}
                  onRefresh={() => {
                    queryClient.invalidateQueries({ queryKey: ["popularUsers", currentFilters] });
                  }}
                  onEndReached={GetMorePopularUsers}
                  onEndReachedThreshold={0.5}
                  renderItem={({ item: user, index }) => {
                    const u = user as PopularUser;
                    const isOnline = onlineUsers.includes(Number(u?.id ?? 0));
                    return (
                      <Box mr="$3" key={index}>
                        {isLoadingPopularUsers && popularUsers.length === 0 ? (
                          <ExploreCardSkeleton style={{ width: CARD_WIDTH, marginLeft: 4, marginBottom: 16 }} />
                        ) : (
                          <ExploreCard
                            id={u.id.toString()}
                            icon={u.icon || ""}
                            name={u.name}
                            isOnline={isOnline}
                            verifiedAt={u.verifiedAt}
                            tags={u.tags || []}
                            gender={u.gender as "MALE" | "FEMALE" | "TRANS_MALE" | "TRANS_FEMALE"}
                            pronouns={u.pronouns as "HE" | "SHE"}
                            price={u.price || ""}
                            liked={u.isFavorited || false}
                            averageRating={(u.averageRating ?? 0) / 2}
                            ratingCount={u.ratingCount || 0}
                            createdAt={u.createdAt}
                            onLike={HandleLike}
                            onPress={() => router.push(`/(profile)/${u.uuid}`)}
                            style={{ width: CARD_WIDTH, marginLeft: 4, marginBottom: 16 }}
                          />
                        )}
                      </Box>
                    );
                  }}
                />

                <HStack mt="-$4" w="$full" alignItems="center" justifyContent="space-between">
                  <Title>{t("explorer.trendingOnDimber")}</Title>
                  <Pressable
                    backgroundColor="$background100"
                    onPress={() => { setActiveNavTab("explore"); setIsSearching(false); setIsSearchIconActive(false); }}
                    accessibilityRole="button"
                    style={styles.pillButton}
                  >
                    <TabText px="$1" fontFamily="$Inter_600SemiBold" color="$text800">
                      {t("wallet.viewAll")}
                    </TabText>
                  </Pressable>
                </HStack>

                <FlatList
                  key={"trendingUsers"}
                  data={isLoadingTrendingUsers && trendingUsers.length === 0 ? Array.from({ length: 6 }) : trendingUsers}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingRight: 16, marginBottom: 24 }}
                  ListEmptyComponent={
                    !isLoadingTrendingUsers && trendingUsers.length === 0 ? (
                      <EmptyListComponent message={t("explorer.noUserFoundWithFilter")} />
                    ) : null
                  }
                  refreshing={isLoadingTrendingUsers && trendingUsers.length > 0}
                  onRefresh={() => {
                    queryClient.invalidateQueries({ queryKey: ["trendingUsers"] });
                  }}
                  onEndReached={GetMoreTrendingUsers}
                  onEndReachedThreshold={0.5}
                  renderItem={({ item: user, index }) => {
                    const u = user as PopularUser;
                    const isOnline = onlineUsers.includes(Number(u?.id ?? 0));
                    return (
                      <Box mr="$3" key={index}>
                        {isLoadingTrendingUsers && trendingUsers.length === 0 ? (
                          <ExploreCardSkeleton style={{ width: CARD_WIDTH, marginLeft: 4 }} />
                        ) : (
                          <ExploreCard
                            id={u.id.toString()}
                            icon={u.icon || ""}
                            name={u.name}
                            isOnline={isOnline}
                            verifiedAt={u.verifiedAt}
                            tags={u.tags || []}
                            price={u.price || ""}
                            gender={u.gender as "MALE" | "FEMALE" | "TRANS_MALE" | "TRANS_FEMALE"}
                            pronouns={u.pronouns as "HE" | "SHE"}
                            liked={u.isFavorited || false}
                            averageRating={(u.averageRating ?? 0) / 2}
                            ratingCount={u.ratingCount || 0}
                            createdAt={u.createdAt}
                            onLike={HandleLike}
                            onPress={() => router.push(`/(profile)/${u.uuid}`)}
                            style={{ width: CARD_WIDTH, marginLeft: 4 }}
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
                <FilterTabs onFiltersChange={handleFiltersChange} />
              </HStack>
              <ViewModeSelector />
              {!isLoadingPopularUsers && popularUsers.length === 0 ? (
                <EmptyList message={t("explorer.noUserFoundWithFilter")} />
              ) : viewMode === "grid" ? (
                <ExploreGrid
                  users={popularUsers.map((u) => ({
                    ...u,
                    id: u.id.toString(),
                    price: Number(u.price) || 0,
                    isFavorited: u.isFavorited || false,
                    createdAt: u.createdAt || "",
                    verifiedAt: u.verifiedAt ?? null,
                    gender: u.gender,
                    pronouns: u.pronouns,
                  }))}
                  isLoading={isLoadingPopularUsers}
                  onLike={HandleLike}
                  onPress={(uuid: string) => router.push(`/(profile)/${uuid}`)}
                  hasMore={hasMorePopularUsers}
                  onLoadMore={GetMorePopularUsers}
                />
              ) : (
                <ExploreList
                  users={popularUsers.map((u) => ({
                    ...u,
                    id: u.id.toString(),
                    price: Number(u.price) || 0,
                    isFavorited: u.isFavorited || false,
                    createdAt: u.createdAt || "",
                    icon: u.icon || "",
                    tags: u.tags || [],
                    gender: (u.gender as "MALE" | "FEMALE" | "TRANS_MALE" | "TRANS_FEMALE") ?? "MALE",
                    pronouns: u.pronouns,
                    onLike: HandleLike,
                    verifiedAt: u.verifiedAt ?? null,
                  }))}
                  isLoading={isLoadingPopularUsers}
                  HandleUserSelect={(user: any) => router.push(`/(profile)/${user.uuid}`)}
                  hasMore={hasMorePopularUsers}
                  onLoadMore={GetMorePopularUsers}
                />
              )}
            </VStack>
          ) : activeNavTab === "news" ? (
            <VStack gap="$4">
              <Title>{t("explorer.dimberNews")}</Title>
              <FlatList
                px={3}
                key={"recentUsers"}
                data={isLoadingRecentUsers && recentUsers.length === 0 ? Array.from({ length: 6 }) : recentUsers}
                showsVerticalScrollIndicator={false}
                numColumns={2}
                columnWrapperStyle={{ gap: 16, marginBottom: 16 }}
                ListEmptyComponent={
                  !isLoadingRecentUsers && recentUsers.length === 0 ? (
                    <EmptyList
                      title={t("explorer.dimberNews")}
                      message={t("explorer.noNewsYet")}
                      suggestion={t("explorer.comeBackForUpdates")}
                      iconComponent={Megaphone}
                    />
                  ) : null
                }
                refreshing={isLoadingRecentUsers && recentUsers.length > 0}
                onRefresh={() => {
                  queryClient.invalidateQueries({ queryKey: ["recentUsers"] });
                }}
                onEndReached={GetMoreRecentUsers}
                onEndReachedThreshold={0.5}
                renderItem={({ item: user, index }) => {
                  const u = user as PopularUser;
                  return (
                    <Box key={index} style={{ width: CARD_WIDTH }}>
                      {isLoadingRecentUsers && recentUsers.length === 0 ? (
                        <ExploreCardSkeleton style={{ width: CARD_WIDTH }} />
                      ) : (
                        <ExploreCard
                          id={u.id.toString()}
                          icon={u.icon || ""}
                          name={u.name}
                          isChecked={u.isChecked || false}
                          verifiedAt={u.verifiedAt}
                          tags={u.tags || []}
                          price={u.price || ""}
                          liked={u.isFavorited || false}
                          gender={(u.gender as "MALE" | "FEMALE") ?? "MALE"}
                          pronouns={u.pronouns} 
                          averageRating={(u.averageRating ?? 0) / 2}
                          ratingCount={u.ratingCount || 0}
                          createdAt={u.createdAt}
                          onLike={HandleLike}
                          onPress={() => router.push(`/(profile)/${u.uuid}`)}
                          style={{ width: CARD_WIDTH }}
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
                data={isLoadingFavorites && favoriteUsers.length === 0 ? Array.from({ length: 6 }) : favoriteUsers}
                showsVerticalScrollIndicator={false}
                numColumns={2}
                columnWrapperStyle={{ gap: 16, marginBottom: 16 }}
                ListEmptyComponent={
                  !isLoadingFavorites && favoriteUsers.length === 0 ? (
                    <EmptyList
                      title={t("explorer.userNotFound")}
                      suggestion={t("explorer.favoriteUsersToAppear")}
                      iconComponent={AlertCircle}
                    />
                  ) : null
                }
                refreshing={isLoadingFavorites && favoriteUsers.length > 0}
                onRefresh={() => {
                  queryClient.invalidateQueries({ queryKey: ["favoritesUsers"] });
                }}
                onEndReached={GetMoreFavoriteUsers}
                onEndReachedThreshold={0.5}
                renderItem={({ item: user, index }) => {
                  const u = user as PopularUser;
                  const isOnline = onlineUsers.includes(Number(u?.id ?? 0));
                  return (
                    <Box key={index} style={{ width: CARD_WIDTH }}>
                      {isLoadingFavorites && favoriteUsers.length === 0 ? (
                        <ExploreCardSkeleton style={{ width: CARD_WIDTH }} />
                      ) : (
                        <ExploreCard
                          id={u.id.toString()}
                          icon={u.icon || ""}
                          name={u.name}
                          isChecked={u.isChecked || false}
                          verifiedAt={u.verifiedAt}
                          tags={u.tags || []}
                          price={u.price || ""}
                          liked={u.isFavorited || false}
                          isOnline={isOnline}
                          averageRating={(u.averageRating ?? 0) / 2}
                          ratingCount={u.ratingCount || 0}
                          gender={(u.gender as "MALE" | "FEMALE") ?? "MALE"}
                          pronouns={u.pronouns}
                          createdAt={u.createdAt}
                          onLike={HandleLike}
                          onPress={() => router.push(`/(profile)/${u.uuid}`)}
                          style={{ width: CARD_WIDTH }}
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
    />
  );

  return (
    <BaseContainer gap="$4" disableBottomSafePadding>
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
        logo={<LogoDimber width={117} height={28} />}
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
