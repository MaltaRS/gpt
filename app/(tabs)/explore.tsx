import { Fragment, useState } from "react";
import { Keyboard, Pressable, Image } from "react-native";
import { useRouter } from "expo-router";

import {
  HStack,
  ScrollView,
  VStack,
  Text,
  FlatList as RNFlatList,
} from "@/gluestackComponents";

import { BaseContainer } from "@/components/BaseContainer";
import { MainTitle } from "@/components/MainTitle";
import { Category, CategoryTabs } from "@/components/tabs/explore/CategoryTabs";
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
  useAnimatedScrollHandler,
  interpolate,
  Extrapolate,
  FlatList as AnimatedFlatList,
} from "react-native-reanimated";
import {
  useInfiniteQuery,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { Search } from "lucide-react-native";

import {
  GetFavorites,
  GetMostPopular,
} from "@/connection/explore/ExploreConnection";

import { useOnlineUsersStore } from "@/stores/onlineUsersStore";

import { handleFavorite } from "@/utils/favorites";

import LogoDimber from "@/assets/icons/LogoDimber.svg";

const ExploreScreen = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const scrollY = useSharedValue(0);

  const onScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  const { notificationsCount } = useNotifications();

  const { data: userFavorites, isLoading: isLoadingFavorites } = useQuery({
    queryKey: ["userFavorites"],
    queryFn: GetFavorites,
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
      Extrapolate.CLAMP
    );

    const opacity = interpolate(
      scrollY.value,
      [0, SCROLL_THRESHOLD],
      [1, 0],
      Extrapolate.CLAMP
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
    zIndex: 999,
  }));

  const [likedIds, setLikedIds] = useState<string[]>([]);

  const categories: Category[] = [
    {
      name: "Geral",
      filterName: "Geral",
    },
    {
      name: "Beleza",
      filterName: "Beleza",
    },
    {
      name: "Tecnologia",
      filterName: "Tecnologia",
    },
    {
      name: "Finanças e Investimentos",
      filterName: "Finanças e Investimentos",
    },
  ];

  const [selectedCategory, setSelectedCategory] = useState<string>(
    categories[0].filterName
  );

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
      (item) => String(item.id) === String(id) && item.isFavorited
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

  return (
    <BaseContainer gap="$4">
      
        <MainTitle
          onPress={() => router.push("/notifications")}
          notificationsCount={notificationsCount}
          hide={isSearching}
          logo={<LogoDimber width={160} height={36} />}
        />
        <Animated.View style={animatedHeaderStyle}>
        <Animated.View style={[animatedSearchStyle, { marginTop: -24, marginBottom: 16 }]}>
          <SearchInput
            isSearching={isSearching}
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
          <CategoryTabs 
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={(category) => setSelectedCategory(category)}
            type="lightBlue"
          />
        )}
        {!isSearching && (
          <Fragment>
            <VStack mt="$2">
              {userFavorites &&
              userFavorites?.length !== 0 &&
              !isLoadingFavorites ? (
                <Fragment>
                  <Text
                    fontFamily="$Inter_700Bold"
                    fontSize="$lg"
                    color="$gray800"
                    lineHeight={28}
                    letterSpacing={0.2}
                    onPress={() => router.push("/facetec-test")}
                  >
                    {t("Highlights")}
                  </Text>
                  <ScrollView
                    style={{ marginTop: 12, marginBottom: 12}}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                  >
                    <HStack gap="$4">
                      {userFavorites.map((item, index) => {
                        const isOnline = onlineUsers.includes(Number(item?.id));

                        return (
                          <FavoriteCard
                            key={index}
                            name={item.name}
                            icon={item.icon || ""}
                            isOnline={isOnline}
                            onPress={() =>
                              router.push(`/(profile)/${item.uuid}`)
                            }
                          />
                        );
                      })}
                    </HStack>
                  </ScrollView>
                      <Pressable  onPress={() => router.push("/(profile)/1234")}>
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
              ) : userFavorites?.length === 0 ? null : (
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
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <HStack gap="$4">
                      {Array(4)
                        .fill(null)
                        .map((_, index) => (
                          <FavoriteCardSkeleton key={index} />
                        ))}
                    </HStack>
                  </ScrollView>
                </Fragment>
              )}
            </VStack>
          </Fragment>
        )}
      </Animated.View>
      <VStack flex={1} style={{ marginTop: -HEADER_HEIGHT }}>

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
            data={isLoadingPopularUsers ? Array(6).fill(null) : popularUsers}
            keyExtractor={(item: any, index) =>
              item?.id?.toString() || index.toString()
            }
            refreshing={isLoadingPopularUsers && popularUsers.length > 0}
            onRefresh={() => {
              queryClient.invalidateQueries({
                queryKey: ["popularUsers"],
              });
            }}
            renderItem={({ item }: any) =>
              isLoadingPopularUsers ? (
                <ExploreCardSkeleton />
              ) : (
                <ExploreCard
                  key={item.uuid}
                  id={item.id}
                  icon={item.icon || ""}
                  name={item.name}
                  tags={item.tags ?? []}
                  price={item.price ?? 6000}
                  isChecked={item.isChecked ?? false}
                  liked={item.isFavorited ?? false}
                  onLike={(id) => HandleLike(id)}
                  onPress={() => router.push(`/(profile)/${item.uuid}`)}
                />
              )
            }
            numColumns={2}
            columnWrapperStyle={{
              justifyContent: "space-between",
            }}
            mb="$1"
            onEndReached={GetPopularUsers}
            onEndReachedThreshold={0.5}
            showsVerticalScrollIndicator={false}
            onScroll={onScroll}
            scrollEventThrottle={16}
            contentContainerStyle={{ paddingTop: HEADER_HEIGHT }}
          />
        )}
      </VStack>
    </BaseContainer>
  );
};

export default ExploreScreen;
