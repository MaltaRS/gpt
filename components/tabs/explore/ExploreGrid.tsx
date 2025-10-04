import React from "react";
import { useWindowDimensions } from "react-native";

import { VStack, FlatList, Box, Spinner } from "@/gluestackComponents";
import { ExploreCard } from "@/components/tabs/explore/ExploreCard";
import { ExploreCardSkeleton } from "@/components/tabs/explore/ExploreCardSkeleton";
import { useOnlineUsersStore } from "@/stores/onlineUsersStore";

interface User {
    id: string;
    uuid: string;
    icon?: string;
    name: string;
    verifiedAt?: string | null;
    tags?: string[];
    price: number;
    gender?: "MALE" | "FEMALE";
    isFavorited: boolean;
    averageRating: number;
    ratingCount: number;
    createdAt: string;
}

interface ExploreGridProps {
    users: User[];
    isLoading: boolean;
    onLike: (id: string, newLikedState: boolean) => void;
    onPress: (uuid: string) => void;
    hasMore: boolean;
    onLoadMore: () => void;
}

export const ExploreGrid: React.FC<ExploreGridProps> = ({
    users,
    isLoading,
    onLike,
    onPress,
    hasMore,
    onLoadMore,
}) => {
    const onlineUsers = useOnlineUsersStore((state) => state.onlineUsers);
    const { width } = useWindowDimensions();

    const CARD_GAP = 16;
    const NUM_CARDS = 2;
    const CARD_WIDTH = (width - CARD_GAP * (NUM_CARDS - 1) - 32) / NUM_CARDS;

    const data = isLoading ? Array.from({ length: 6 }) : users;

    return (
        <VStack gap="$4" px={3}>
            <FlatList
                data={data}
                showsVerticalScrollIndicator={false}
                numColumns={2}
                columnWrapperStyle={{ gap: 16, marginBottom: 16 }}
                refreshing={isLoading && users.length > 0}
                onEndReached={onLoadMore}
                onEndReachedThreshold={0.5}
                ListFooterComponent={() =>
                    hasMore && isLoading ? (
                        <Box
                            height={16}
                            alignItems="center"
                            justifyContent="center"
                        >
                            <Spinner />
                        </Box>
                    ) : null
                }
                renderItem={({ item: user, index }) => {
                    if (isLoading || !user) {
                        return (
                            <Box key={index} style={{ width: CARD_WIDTH }}>
                                <ExploreCardSkeleton
                                    style={{ width: CARD_WIDTH }}
                                />
                            </Box>
                        );
                    }

                    const userData = user as User;

                    const isOnline = onlineUsers.includes(Number(userData.id));

                    return (
                        <Box key={index} style={{ width: CARD_WIDTH }}>
                            <ExploreCard
                                id={userData.id}
                                icon={userData.icon || ""}
                                name={userData.name}
                                isOnline={isOnline}
                                tags={userData.tags || []}
                                price={userData.price.toString()}
                                liked={userData.isFavorited}
                                averageRating={
                                    (userData.averageRating ?? 0) / 2
                                }
                                ratingCount={userData.ratingCount}
                                createdAt={userData.createdAt}
                                gender={userData.gender}
                                verifiedAt={userData.verifiedAt ?? null}
                                onLike={async (
                                    id: string,
                                    newLikedState: boolean,
                                ) => {
                                    onLike(id, newLikedState);
                                }}
                                onPress={() => onPress(userData.uuid)}
                                style={{ width: CARD_WIDTH }}
                            />
                        </Box>
                    );
                }}
            />
        </VStack>
    );
};
