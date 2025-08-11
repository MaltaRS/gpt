import { useState } from "react";
import type { ViewStyle } from "react-native";
import { Heart } from "lucide-react-native";
import { useQueryClient } from "@tanstack/react-query";
import { Colors } from "@/constants/Colors";
import { ProfileName, TagText, Caption, Price } from "@/components/typography";
import RatingStars from "@/components/ui/RatingStars";

import {
    HStack,
    VStack,
    Pressable,
    Box,
    Card,
    Avatar,
    AvatarImage,
    AvatarFallbackText,
    AvatarBadge,
    Image,
} from "@/gluestackComponents";

import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { formatCentsToMoney } from "@/utils/money";

// @ts-expect-error - png icons are not typed
import DimberLogo from "@/assets/icons/icon.png";

export type ExploreCardProps = {
    id: string;
    icon: string;
    name: string;
    tags: string[];
    price: number | string; // em centavos
    averageRating?: number; // 0–5
    ratingCount: number;
    createdAt?: string;
    verifiedAt?: string | null;
    isOnline?: boolean;
    liked: boolean;
    onLike: (id: string, newLikedState: boolean) => Promise<void>;
    onPress: () => void;
    style?: ViewStyle;
    [key: string]: any;
};

// ------------------ Like ------------------
const RatingLikeButton = ({
    liked,
    onPress,
}: {
    liked: boolean;
    onPress: () => void;
}) => (
    <Pressable
        onPress={onPress}
        position="absolute"
        top={-4}
        right={1}
        zIndex={10}
        rounded="$full"
        p="$1.5"
        bgColor="$gray50"
        elevation={0}
        accessibilityRole="button"
        accessibilityLabel={
            liked ? "Remover dos favoritos" : "Adicionar aos favoritos"
        }
    >
        <Heart
            size={15}
            color={liked ? "#ea5f82" : "#D1D5DB"}
            fill={liked ? "#ea5f82" : "none"}
        />
    </Pressable>
);

// ------------------ Badges ------------------
const NewUserBadge = () => (
    <Box
        position="absolute"
        top={0}
        left={4}
        zIndex={15}
        bgColor="$orange500"
        borderRadius="$full"
        px="$2"
        py="$1"
        elevation={2}
        pointerEvents="none"
    >
        <Caption
            size="2xs"
            weight="semibold"
            color="$white"
            textTransform="uppercase"
        >
            Novo
        </Caption>
    </Box>
);

// menos de 1 mês
const isNewUser = (createdAt?: string): boolean => {
    if (!createdAt) return false;
    const userCreationDate = new Date(createdAt);
    const currentDate = new Date();
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(currentDate.getMonth() - 1);
    return userCreationDate > oneMonthAgo;
};

// ------------------ Avatar ------------------
const CardAvatar = ({
    name,
    imageLink,
    isOnline,
}: {
    name: string;
    imageLink?: string;
    isOnline?: boolean;
}) => (
    <Avatar size="2xl" position="relative" mb="$1" bgColor="$gray200">
        <AvatarFallbackText size="2xl">{name}</AvatarFallbackText>
        {imageLink ? (
            <AvatarImage
                source={{ uri: imageLink }}
                alt={`Foto de perfil de ${name}`}
            />
        ) : null}
        {isOnline ? <AvatarBadge bgColor="$positive" /> : null}
    </Avatar>
);

// ------------------ Price Pill ------------------
const PricePill = ({ price }: { price: number | string }) => (
    <Box
        bgColor={Colors.primaryDefault}
        borderRadius="$full"
        py={6}
        px="$1"
        mt="$1"
        mb={8}
        w="$full"
    >
        <HStack
            alignItems="center"
            justifyContent="space-between"
            gap="$4"
            paddingLeft={18}
            paddingRight={18}
        >
            <Image
                source={DimberLogo}
                style={{ width: 28, height: 18 }}
                alt="Dimber Logo"
            />
            <HStack>
                <Price>{formatCentsToMoney(Number(price))}</Price>
            </HStack>
        </HStack>
    </Box>
);

// ------------------ ExploreCard (grid) ------------------
export const ExploreCard = ({
    id,
    icon,
    name,
    tags,
    price,
    averageRating = 0,
    ratingCount,
    createdAt,
    verifiedAt,
    isOnline = false,
    liked: initialLiked,
    onLike,
    onPress,
    style,
    ...rest
}: ExploreCardProps) => {
    const queryClient = useQueryClient();
    const [liked, setLiked] = useState(initialLiked);
    const showNewBadge = isNewUser(createdAt);

    const isVerified = verifiedAt !== null;

    const handleLike = async () => {
        const prev = liked;
        setLiked(!prev);
        queryClient.invalidateQueries({ queryKey: ["favoritesUsers"] });
        try {
            await onLike(id, !prev);
        } catch (e) {
            console.error("Failed to update like status:", e);
            setLiked(prev);
        }
    };

    return (
        <Pressable style={style} {...rest}>
            <Card
                variant="ghost"
                p="$2"
                bgColor="$white"
                borderColor="$gray200"
                borderWidth={0.8}
                rounded="$xl"
                elevation={0}
                overflow="hidden"
                position="relative"
            >
                <VStack alignItems="center" mt="$1" gap="$1">
                    <Pressable onPress={onPress} px="$2" position="relative">
                        <CardAvatar
                            name={name}
                            imageLink={icon}
                            isOnline={isOnline}
                        />
                        {showNewBadge && <NewUserBadge />}
                    </Pressable>

                    <RatingLikeButton liked={liked} onPress={handleLike} />

                    <VStack alignItems="center" w="$full">
                        <HStack
                            alignItems="center"
                            justifyContent="center"
                            gap="$1"
                        >
                            <Pressable onPress={onPress}>
                                <ProfileName
                                    numberOfLines={1}
                                    style={{ maxWidth: 250 }}
                                >
                                    {name}
                                </ProfileName>
                            </Pressable>
                            {isVerified && (
                                <MaterialIcons
                                    name="verified"
                                    size={12}
                                    color={Colors.primaryDefault}
                                    style={{ marginTop: 2 }}
                                />
                            )}
                        </HStack>

                        <TagText
                            textAlign="center"
                            numberOfLines={1}
                            style={{ maxWidth: 250 }}
                        >
                            {tags && tags.length > 0
                                ? tags.slice(0, 2).join(", ")
                                : "Sem categorias"}
                        </TagText>

                        <RatingStars
                            variant="stacked"
                            rating={averageRating}
                            reviewCount={ratingCount}
                        />
                    </VStack>
                </VStack>

                <HStack w="$full" justifyContent="center">
                    <Pressable onPress={onPress}>
                        <PricePill price={price} />
                    </Pressable>
                </HStack>
            </Card>
        </Pressable>
    );
};
