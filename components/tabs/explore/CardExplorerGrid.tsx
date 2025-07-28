import React from 'react';
import { useWindowDimensions } from 'react-native';
import { HStack, VStack, Text, Pressable } from "@/gluestackComponents";
import { ExploreCard } from "@/components/tabs/explore/ExploreCard";
import { ExploreCardSkeleton } from "@/components/tabs/explore/ExploreCardSkeleton";
import { useTranslation } from "react-i18next";

interface User {
    id: string;
    uuid: string;
    icon?: string;
    name: string;
    isChecked: boolean;
    tags?: string[];
    price: number;
    isFavorited: boolean;
    averageRating: number;
    ratingCount: number;
    createdAt: string;
}

interface CardExplorerGridProps {
    users: User[];
    isLoading: boolean;
    onLike: (id: string) => void;
    onPress: (uuid: string) => void;
    onlineUsers: number[];
    hasMore: boolean;
    onLoadMore: () => void;
}

function groupInPairs<T>(arr: T[], size: number): T[][] {
    const result = [];
    for (let i = 0; i < arr.length; i += size) {
        result.push(arr.slice(i, i + size));
    }
    return result;
}

export const CardExplorerGrid: React.FC<CardExplorerGridProps> = ({
    users,
    isLoading,
    onLike,
    onPress,
    onlineUsers,
    hasMore,
    onLoadMore
}) => {
    const { t } = useTranslation();
    const { width } = useWindowDimensions();
    
    const CARD_GAP = 16;
    const NUM_CARDS = 2;
    const CARD_WIDTH = (width - CARD_GAP * (NUM_CARDS - 1) - 32) / NUM_CARDS;
    
    const NUM_ROWS = 2;
    const groupedUsers = groupInPairs(
        isLoading ? Array(6).fill(null) : users,
        NUM_ROWS,
    );

    return (
        <VStack>
            <Text
                fontFamily="$Inter_700Bold"
                fontSize="$lg"
                color="$gray800"
                lineHeight={28}
                letterSpacing={0.2}
                mb="$4"
            >
                {t("Explore Dimber")} - Grade
            </Text>

            <VStack gap="$4">
                {groupedUsers.map((pair, index) => (
                    <HStack key={index} gap="$4">
                        {pair.map((user, userIndex) => {
                            if (!user) {
                                return (
                                    <ExploreCardSkeleton
                                        key={userIndex}
                                        cardWidth={CARD_WIDTH}
                                    />
                                );
                            }
                            return (
                                <ExploreCard
                                    key={userIndex}
                                    id={user.id}
                                    icon={user.icon || ""}
                                    name={user.name}
                                    isChecked={user.isChecked}
                                    tags={user.tags || []}
                                    price={user.price}
                                    liked={user.isFavorited}
                                    averageRating={user.averageRating}
                                    ratingCount={user.ratingCount}
                                    createdAt={user.createdAt}
                                    onLike={onLike}
                                    onPress={() => onPress(user.uuid)}
                                    cardWidth={CARD_WIDTH}
                                    onlineUsers={onlineUsers}
                                />
                            );
                        })}
                    </HStack>
                ))}
            </VStack>

            {hasMore && (
                <Pressable
                    onPress={onLoadMore}
                    mt="$4"
                    alignItems="center"
                >
                    <Text
                        fontFamily="$Inter_700Bold"
                        fontSize="$md"
                        color="$primaryDefault"
                    >
                        {t("Load more")}
                    </Text>
                </Pressable>
            )}
        </VStack>
    );
};

