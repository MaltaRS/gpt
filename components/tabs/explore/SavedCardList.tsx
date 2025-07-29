import React from "react";
import { Pressable as RNPressable } from "react-native";
import {
    HStack,
    VStack,
    Text,
    Pressable,
    Box,
    Image,
} from "@/gluestackComponents";
import { useTranslation } from "react-i18next";
import { Heart, Star } from "lucide-react-native";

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

interface SavedCardListProps {
    users: User[];
    isLoading: boolean;
    onLike: (id: string) => void;
    onPress: (uuid: string) => void;
    onlineUsers: number[];
    hasMore: boolean;
    onLoadMore: () => void;
}

const SavedCardListItem: React.FC<{
    user: User;
    onLike: (id: string) => void;
    onPress: (uuid: string) => void;
    onlineUsers: number[];
}> = ({ user, onLike, onPress, onlineUsers }) => {
    const isOnline = onlineUsers.includes(Number(user.id));

    return (
        <Pressable
            onPress={() => onPress(user.uuid)}
            backgroundColor="white"
            borderRadius="$lg"
            p="$4"
            mb="$3"
            shadowColor="$gray300"
            shadowOffset={{ width: 0, height: 2 }}
            shadowOpacity={0.1}
            shadowRadius={4}
            elevation={2}
        >
            <HStack alignItems="center" gap="$4">
                {/* Avatar com indicador online */}
                <Box position="relative">
                    <Image
                        source={{
                            uri: user.icon || "https://via.placeholder.com/60",
                        }}
                        alt={user.name}
                        width={60}
                        height={60}
                        borderRadius="$full"
                    />
                    {isOnline && (
                        <Box
                            position="absolute"
                            bottom={2}
                            right={2}
                            width={16}
                            height={16}
                            backgroundColor="$green500"
                            borderRadius="$full"
                            borderWidth={2}
                            borderColor="white"
                        />
                    )}
                </Box>

                {/* Informações do usuário */}
                <VStack flex={1} gap="$1">
                    <HStack
                        justifyContent="space-between"
                        alignItems="flex-start"
                    >
                        <VStack flex={1}>
                            <Text
                                fontFamily="$Inter_600SemiBold"
                                fontSize="$md"
                                color="$gray800"
                                numberOfLines={1}
                            >
                                {user.name}
                            </Text>

                            {/* Tags */}
                            {user.tags && user.tags.length > 0 && (
                                <HStack gap="$1" flexWrap="wrap" mt="$1">
                                    {user.tags.slice(0, 2).map((tag, index) => (
                                        <Box
                                            key={index}
                                            backgroundColor="$gray100"
                                            borderRadius="$sm"
                                            px="$2"
                                            py="$1"
                                        >
                                            <Text
                                                fontSize="$xs"
                                                color="$gray600"
                                                fontFamily="$Inter_400Regular"
                                            >
                                                {tag}
                                            </Text>
                                        </Box>
                                    ))}
                                </HStack>
                            )}
                        </VStack>

                        {/* Botão de favorito */}
                        <RNPressable
                            onPress={() => onLike(user.id)}
                            style={{
                                padding: 8,
                            }}
                        >
                            <Heart
                                size={20}
                                color={user.isFavorited ? "#FF6B6B" : "#9CA3AF"}
                                fill={
                                    user.isFavorited ? "#FF6B6B" : "transparent"
                                }
                            />
                        </RNPressable>
                    </HStack>

                    {/* Rating e preço */}
                    <HStack
                        justifyContent="space-between"
                        alignItems="center"
                        mt="$2"
                    >
                        <HStack alignItems="center" gap="$1">
                            <Star size={14} color="#FFD700" fill="#FFD700" />
                            <Text
                                fontSize="$sm"
                                color="$gray600"
                                fontFamily="$Inter_400Regular"
                            >
                                {user.averageRating.toFixed(1)} (
                                {user.ratingCount})
                            </Text>
                        </HStack>

                        <Text
                            fontSize="$md"
                            fontFamily="$Inter_700Bold"
                            color="$primaryDefault"
                        >
                            R$ {user.price.toFixed(2)}
                        </Text>
                    </HStack>
                </VStack>
            </HStack>
        </Pressable>
    );
};

const SavedCardListSkeleton: React.FC = () => {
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
    onLike,
    onPress,
    onlineUsers,
    hasMore,
    onLoadMore,
}) => {
    const { t } = useTranslation();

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
                {t("Explore Dimber")} - Lista
            </Text>

            <VStack>
                {isLoading
                    ? // Skeleton loading
                      Array.from({ length: 6 }, (_, index) => (
                          <SavedCardListSkeleton key={index} />
                      ))
                    : // Lista de usuários
                      users.map((user) => (
                          <SavedCardListItem
                              key={user.id}
                              user={user}
                              onLike={onLike}
                              onPress={onPress}
                              onlineUsers={onlineUsers}
                          />
                      ))}
            </VStack>

            {hasMore && (
                <Pressable onPress={onLoadMore} mt="$4" alignItems="center">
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
