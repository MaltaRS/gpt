import React from "react";
import { HStack, VStack, Box, FlatList, Spinner } from "@/gluestackComponents";

import { SavedCardListItem, SavedCardListItemProps } from "./SavedCardListItem";

interface SavedCardListProps {
    users: SavedCardListItemProps[];
    isLoading: boolean;
    HandleUserSelect: (user: SavedCardListItemProps) => void;
    hasMore?: boolean;
    onLoadMore?: () => void;
}

const SavedCardListItemSkeleton: React.FC = () => {
    return (
        <Box
            backgroundColor="$gray100"
            borderRadius="$lg"
            p="$4"
            mb="$3"
            opacity={0.7}
        >
            <HStack alignItems="center" gap="$4">
                <Box
                    width={60}
                    height={60}
                    backgroundColor="$gray200"
                    borderRadius="$full"
                />
                <VStack flex={1} gap="$2">
                    <Box
                        height={16}
                        backgroundColor="$gray200"
                        borderRadius="$sm"
                        width="60%"
                    />
                    <Box
                        height={12}
                        backgroundColor="$gray200"
                        borderRadius="$sm"
                        width="40%"
                    />
                    <HStack justifyContent="space-between" mt="$2">
                        <Box
                            height={12}
                            backgroundColor="$gray200"
                            borderRadius="$sm"
                            width="30%"
                        />
                        <Box
                            height={16}
                            backgroundColor="$gray200"
                            borderRadius="$sm"
                            width="25%"
                        />
                    </HStack>
                </VStack>
            </HStack>
        </Box>
    );
};

export const SavedCardList: React.FC<SavedCardListProps> = ({
    users,
    isLoading,
    HandleUserSelect,
    hasMore = false,
    onLoadMore,
}) => {
    const data = isLoading ? Array.from({ length: 6 }) : users;

    return (
        <VStack gap="$4">
            <FlatList
                data={data}
                showsVerticalScrollIndicator={false}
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
                        return <SavedCardListItemSkeleton key={index} />;
                    }

                    const userData = user as SavedCardListItemProps;
                    return (
                        <SavedCardListItem
                            id={String(userData.id)}
                            name={userData.name}
                            icon={userData.icon ?? ""}
                            tags={userData.tags ?? []}
                            ratingCount={userData.ratingCount ?? 0}
                            price={Number(userData.price ?? 6000)}
                            averageRating={(userData.averageRating ?? 0) / 2}
                            createdAt={userData.createdAt ?? ""}
                            isChecked={userData.isChecked ?? false}
                            onPress={() => HandleUserSelect(userData)}
                            key={userData.id}
                            liked={userData.isFavorited ?? false}
                            onLike={async (id, newLikedState) => {
                                await userData.onLike(id, newLikedState);
                            }}
                        />
                    );
                }}
            />
        </VStack>
    );
};
