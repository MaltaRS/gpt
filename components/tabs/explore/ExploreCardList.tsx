import { useState } from "react";
import type { ViewStyle } from "react-native";
import { Heart } from "lucide-react-native";
import { useQueryClient } from "@tanstack/react-query";
import { Colors } from "@/constants/Colors";
import RatingStars from "@/components/ui/RatingStars";
import { useTranslation } from "react-i18next";

import {
    Caption,
    Tag,
    Label,
    ProfileName,
    Price,
} from "@/components/typography";

import {
    HStack,
    Avatar,
    AvatarFallbackText,
    AvatarImage,
    VStack,
    Pressable,
    Box,
    AvatarBadge,
} from "@/gluestackComponents";

import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { formatCentsToMoney } from "@/utils/money";

export type ExploreCardListProps = {
    id: string;
    icon: string;
    name: string;
    tags: string[];
    price: number; // em centavos
    averageRating: number; // 0–5
    ratingCount: number;
    createdAt?: string;
    positionRank?: number;
    verifiedAt?: string | null;
    liked: boolean;
    isOnline: boolean;
    onLike: (id: string, newLikedState: boolean) => Promise<void>;
    onPress: () => void;
    style?: ViewStyle;
    [key: string]: any;
};

const RatingLikeButton = ({
    liked,
    onPress,
    t,
}: {
    liked: boolean;
    onPress: () => void;
    t: (key: string) => string;
}) => (
    <Pressable
        onPress={onPress}
        zIndex={10}
        rounded="$full"
        p="$1.5"
        bgColor="$gray50"
        mr="$2"
        elevation={0}
        accessibilityRole="button"
        accessibilityLabel={
            liked ? t("exploreCard.removeFavorite") : t("exploreCard.addFavorite")
        }
    >
        <Heart
            size={15}
            color={liked ? "#ea5f82" : "#D1D5DB"}
            fill={liked ? "#ea5f82" : "none"}
        />
    </Pressable>
);

const NewUserBadge = ({ t }: { t: (key: string) => string }) => (
    <Box
        position="absolute"
        top={10}
        left={0}
        zIndex={15}
        bgColor="$orange500"
        borderRadius="$full"
        px="$1.5"
        py="$0"
        elevation={2}
        pointerEvents="none"
    >
        <Caption
            size="2xs"
            fontSize={6}
            weight="semibold"
            color="$white"
            textTransform="uppercase"
        >
            {t("exploreCard.newBadge")}
        </Caption>
    </Box>
);

const isNewUser = (createdAt?: string): boolean => {
    if (!createdAt) return false;
    const userCreationDate = new Date(createdAt);
    const currentDate = new Date();
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(currentDate.getMonth() - 1);
    return userCreationDate > oneMonthAgo;
};

export const ExploreCardList = ({
    id,
    icon,
    name,
    verifiedAt,
    tags,
    price,
    averageRating,
    ratingCount,
    createdAt,
    positionRank,
    isOnline,
    onPress,
    style,
    liked: initialLiked,
    onLike,
    ...rest
}: ExploreCardListProps) => {
    const { t } = useTranslation();
    const queryClient = useQueryClient();
    const [liked, setLiked] = useState(initialLiked);
    const showNewBadge = isNewUser(createdAt);

    const isVerified = verifiedAt !== null;

    const handleLike = async () => {
        const previousLiked = liked;
        setLiked(!previousLiked);

        queryClient.invalidateQueries({ queryKey: ["favoritesUsers"] });

        try {
            await onLike(id, !previousLiked);
        } catch (error) {
            console.error(t("exploreCard.likeUpdateError"), error);
            setLiked(previousLiked);
        }
    };

    return (
        <Pressable
            {...rest}
            onPress={onPress}
            style={style}
            accessibilityRole="button"
            accessibilityLabel={t("exploreCard.openProfileAlt", { name })}

        >
            <HStack
                gap="$2"
                justifyContent="center"
                alignItems="center"
                pr="1"
                pl="2"
                p="$2"
            >
                <HStack gap="$3" alignItems="center" flex={1}>

                    <Avatar size="xl"
                    >
                        <AvatarFallbackText >
                            {name}
                        </AvatarFallbackText>
                        {!!icon && (
                            <AvatarImage
                                source={{ uri: icon }}
                                alt={t("exploreCard.profilePhotoAlt", { name })}
                            />
                        )}
                        {isOnline && <AvatarBadge  />}
                    </Avatar>

                    {typeof positionRank === "number" && (
                        <Box
                            position="absolute"
                            top={-6}
                            right={-6}
                            bgColor={Colors.primaryDefault}
                            px="$2"
                            py="$1"
                            minWidth={22}
                            height={18}
                            borderBottomLeftRadius={8}
                            borderTopRightRadius={10}
                            zIndex={10}
                            alignItems="center"
                            justifyContent="center"
                            pointerEvents="none"
                        >
                            <Label
                                size="xs"
                                weight="bold"
                                color="$white"
                                textAlign="center"
                            >
                                {positionRank}º
                            </Label>
                        </Box>
                    )}


                    <VStack
                        justifyContent="space-between"
                        borderBottomWidth="$1"
                        borderColor="$gray100"
                        flex={1}
                        py="$2"
                    >
                        <HStack
                            alignItems="center"
                            justifyContent="space-between"
                            mb="$2"
                            gap="$2"
                            flex={1}
                        >
                            <VStack gap={2} flex={1}>
                                <HStack alignItems="center">
                                    <ProfileName
                                        style={{ flexShrink: 1 }}
                                        numberOfLines={1}
                                    >
                                        {name}
                                    </ProfileName>

                                    {isVerified && (
                                        <MaterialIcons
                                            name="verified"
                                            size={12}
                                            color={Colors.primaryDefault}
                                            style={{
                                                marginLeft: 4,
                                                marginTop: 2,
                                            }}
                                        />
                                    )}
                                </HStack>

                                <Tag numberOfLines={1}>
                                    {tags && tags.length > 0
                                        ? tags.slice(0, 2).join(", ")
                                        : t("exploreCard.noCategories")}
                                </Tag>

                                <RatingStars
                                    rating={averageRating}
                                    reviewCount={ratingCount}
                                />
                            </VStack>

                            <RatingLikeButton
                                liked={liked}
                                onPress={handleLike}
                                t={t} 
                            />

                            <HStack
                                alignItems="center"
                                justifyContent="center"
                                width={82}
                                py="$2"
                                bgColor={Colors.primaryDefault}
                                borderRadius="$full"
                                shadowColor="#000000"
                                shadowOffset={{ width: 0, height: 3 }}
                                shadowOpacity={0.15}
                                shadowRadius={4}
                                elevation={4}
                            >
                                <Price variant="list">
                                    {formatCentsToMoney(price)}
                                </Price>
                            </HStack>
                        </HStack>
                    </VStack>
                </HStack>
            </HStack>
            {showNewBadge && <NewUserBadge t={t} />} 
        </Pressable>
    );
};
