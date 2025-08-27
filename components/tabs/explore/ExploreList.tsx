import React from "react";
import { FlatList } from "react-native";
import { HStack, VStack, Box, Spinner } from "@/gluestackComponents";

import { ExploreCardList } from "./ExploreCardList";
import { useOnlineUsersStore } from "@/stores/onlineUsersStore";

// Tipo de cada usuário mostrado na lista
type ExploreUser = {
    id: string | number;
    name: string;
    icon?: string;
    tags?: string[];
    ratingCount?: number;
    price?: number | string;
    averageRating?: number; // Ex.: 0–10 (ajustamos para a escala interna no card)
    createdAt?: string;
    verifiedAt?: string | null;
    isFavorited?: boolean;
    onLike?: (id: string, newLikedState: boolean) => Promise<void>;
};

interface ExploreListProps {
    users: ExploreUser[];
    isLoading: boolean;
    HandleUserSelect: (user: ExploreUser) => void;
    hasMore?: boolean;
    onLoadMore?: () => void;
}

const ExploreListSkeleton: React.FC = () => {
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

export const ExploreList: React.FC<ExploreListProps> = ({
    users,
    isLoading,
    HandleUserSelect,
    hasMore = false,
    onLoadMore,
}) => {
    const onlineUsers = useOnlineUsersStore();

    // Quando estiver carregando inicial, renderiza skeletons.
    const data: (ExploreUser | undefined)[] =
        isLoading && users.length === 0
            ? Array.from({ length: 6 }, () => undefined)
            : users;

    return (
        <VStack gap="$4">
            <FlatList<ExploreUser | undefined>
                data={data}
                showsVerticalScrollIndicator={false}
                refreshing={isLoading && users.length > 0}
                onEndReached={hasMore ? onLoadMore : undefined}
                onEndReachedThreshold={0.5}
                keyExtractor={(item, idx) =>
                    item ? String(item.id) : `skeleton-${idx}`
                }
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
                    // Skeleton
                    if (!user) {
                        return (
                            <ExploreListSkeleton key={`skeleton-${index}`} />
                        );
                    }

                    const isOnline = onlineUsers.onlineUsers.includes(
                        Number(user?.id ?? 0),
                    );

                    console.log(isOnline);

                    // Card real
                    return (
                        <ExploreCardList
                            id={String(user.id)}
                            name={user.name}
                            icon={user.icon ?? ""}
                            tags={user.tags ?? []}
                            verifiedAt={user.verifiedAt ?? null}
                            ratingCount={user.ratingCount ?? 0}
                            price={Number(user.price ?? 6000)}
                            averageRating={(user.averageRating ?? 0) / 2}
                            createdAt={user.createdAt ?? ""}
                            liked={user.isFavorited ?? false}
                            isOnline={isOnline}
                            onPress={() => HandleUserSelect(user)}
                            onLike={async (id, newLikedState) => {
                                await user.onLike?.(id, newLikedState);
                            }}
                        />
                    );
                }}
            />
        </VStack>
    );
};
