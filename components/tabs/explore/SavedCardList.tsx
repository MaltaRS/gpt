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
import { SavedCardListItem, SavedCardListItemProps } from "./SavedCardListItem";


interface SavedCardListProps {
    users: SavedCardListItemProps[];
    isLoading: boolean;
    HandleUserSelect: (user: SavedCardListItemProps) => void;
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
}) => {
    const { t } = useTranslation();

    return (
        <VStack mt="$4" gap="$4">
            <Text
                fontFamily="$Inter_700Bold"
                fontSize="$lg"
                color="$gray800"
                lineHeight={18}
                letterSpacing={0.2}
            >
                {t("Explore Dimber")}
            </Text>

            <VStack gap="$4">
                {isLoading
                    ? // Skeleton loading
                      Array.from({ length: 6 }, (_, index) => (
                          <SavedCardListItemSkeleton key={index} />
                      ))
                    : // Lista de usuários
                      users.map((user) => (
                          <SavedCardListItem
                              id={String(user.id)}
                              name={user.name}
                              icon={user.icon ?? ""}
                              tags={user.tags ?? []}
                              ratingCount={user.ratingCount ?? 0}
                              price={Number(user.price ?? 6000)}
                              averageRating={(user.averageRating ?? 0) / 2}
                              // isFavorited={user.isFavorited ?? false} // Removido, pois não existe no componente original
                              // showFavorite={false} // Removido, pois não existe no componente original
                              onPress={() => HandleUserSelect(user)}
                              key={user.id}
                          />
                      ))}
            </VStack>
        </VStack>
    );
};


