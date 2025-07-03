import React, { useState } from "react";

import {
    Avatar,
    AvatarFallbackText,
    AvatarImage,
    Card,
    HStack,
    Text,
    VStack,
    Pressable,
    Box,
    Image,
} from "@/gluestackComponents";

import { Star, Heart } from "lucide-react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import DimberLogo2 from "@/assets/icons/icon.png";
import { ViewStyle } from "react-native";
import { formatCentsToMoney } from "@/utils/money";

export type RatingExploreCardProps = {
    id: string;
    icon: string;
    name: string;
    tags: string[];
    price: string;
    isChecked: boolean;
    liked: boolean;
    rating?: number; // 0-5 (opcional para segurança)
    reviewCount: number;
    createdAt?: string; // Data de criação do usuário (ISO string ou timestamp)
    onLike: (id: string, newLikedState: boolean) => Promise<void>;
    onPress: () => void;
    style?: ViewStyle;
    [key: string]: any; // permite props extras
};

const RatingCardAvatar = ({
    name,
    imageLink,
}: {
    name: string;
    imageLink: string;
}) => (
    <Avatar
        width={96}
        height={96}
        mt="$1"
        mb="$2"
        bg="#00a8ff25"
        position="relative"
    >
        <AvatarFallbackText size="2xl">{name}</AvatarFallbackText>
        <AvatarImage
            width={96}
            height={96}
            source={imageLink ? { uri: imageLink } : undefined}
            alt={`Foto de perfil de ${name}`}
        />
    </Avatar>
);

const RatingStars = ({
    rating = 4.3, // vira do servidor
    reviewCount = 12, // vira do servidor
}: {
    rating?: number;
    reviewCount: number;
}) => {
    const validRating =
        typeof rating === "number" && !isNaN(rating) ? rating : 0;

    const renderStars = () => {
        const stars = [];
        for (let i = 1; i <= 5; i++) {
            stars.push(
                <Star
                    key={i}
                    size={12}
                    color={i <= validRating ? "#FFD700" : "#D1D5DB"}
                    fill={i <= validRating ? "#FFD700" : "none"}
                />,
            );
        }
        return stars;
    };

    return (
        <VStack alignItems="center" space="$1" mt="$1">
            <HStack space="xs">{renderStars()}</HStack>
            <HStack alignItems="center" space="$1">
                <Text size="xs" color="$gray700" fontWeight="$bold">
                    {validRating.toFixed(1)}
                </Text>
                <Text size="xs" color="$gray500">
                    ({reviewCount}{" "}
                    {reviewCount === 1 ? "avaliação" : "avaliações"})
                </Text>
            </HStack>
        </VStack>
    );
};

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
        top={0}
        right={6}
        zIndex={10}
        rounded="$full"
        p="$1.5"
        bgColor="$gray50"
        shadow="2"
    >
        <Heart
            size={15}
            color={liked ? "#ea5f82" : "#D1D5DB"}
            fill={liked ? "#ea5f82" : "none"}
        />
    </Pressable>
);

const NewUserBadge = () => (
    <Box
        position="absolute"
        top={-2}
        left={-2}
        zIndex={15}
        bg="#FF6B35"
        borderRadius="$full"
        px="$2"
        py="$1"
        shadow="3"
    >
        <Text
            size="2xs"
            color="white"
            fontFamily="$Inter_600SemiBold"
            textTransform="uppercase"
        >
            Novo
        </Text>
    </Box>
);

const RatingPrice = ({ price }: { price: string }) => (
    <Box
        bg="#00A8FF"
        borderRadius="$lg"
        py="8"
        px="$1"
        mt="$2"
        mb="7"
        w="$full"
    >
        <HStack
            alignItems="center"
            justifyContent="space-between"
            paddingLeft={18}
            paddingRight={18}
        >
            <Image
                marginRight={15}
                source={DimberLogo2}
                style={{ width: 22, height: 16 }}
                alt="Dimber Logo"
            />
            <HStack>
                <Text
                    fontSize="$xs"
                    fontFamily="$Inter_600SemiBold"
                    color="#FFF"
                >
                    {formatCentsToMoney(price)}
                </Text>
            </HStack>
        </HStack>
    </Box>
);

// Função para verificar se o usuário é novo (menos de 1 mês)
const isNewUser = (createdAt?: string): boolean => {
    if (!createdAt) return false;

    const userCreationDate = new Date(createdAt);
    const currentDate = new Date();
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(currentDate.getMonth() - 1);

    return userCreationDate > oneMonthAgo;
};

export const ExploreCard = ({
    id,
    icon,
    name,
    isChecked,
    tags,
    price,
    liked: initialLiked,
    rating,
    reviewCount,
    createdAt,
    onLike,
    onPress,
    style,
    ...rest
}: RatingExploreCardProps) => {
    const [liked, setLiked] = useState(initialLiked);
    const showNewBadge = isNewUser(createdAt);

    const handleLike = async () => {
        const previousLiked = liked;
        setLiked(!previousLiked);

        try {
            await onLike(id, !previousLiked);
        } catch (error) {
            console.error("Failed to update like status:", error);
            setLiked(previousLiked);
        }
    };

    return (
        <Pressable w="48.5%" mb="$3" style={style} {...rest}>
            <Card
                variant="ghost"
                p="$2"
                bgColor="#FFF"
                borderColor="$gray200"
                borderWidth={1}
                rounded="$xl"
                shadow="4"
                overflow="hidden"
                position="relative"
            >
                <VStack alignItems="center" mt="$1">
                    <Pressable onPress={onPress} px="$2" position="relative">
                        <RatingCardAvatar name={name} imageLink={icon} />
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
                                <Text
                                    size="sm"
                                    fontFamily="$Inter_600SemiBold"
                                    color="$gray900"
                                    numberOfLines={1}
                                    maxWidth={250}
                                >
                                    {name}
                                </Text>
                            </Pressable>
                            {isChecked && (
                                <MaterialIcons
                                    name="verified"
                                    size={16}
                                    color="#00A8FF"
                                />
                            )}
                        </HStack>

                        <Text
                            size="xs"
                            color="$gray600"
                            textAlign="center"
                            numberOfLines={1}
                        >
                            {tags.length > 0
                                ? tags.slice(0, 2).join(", ")
                                : "Sem categorias"}
                        </Text>

                        <RatingStars
                            rating={rating}
                            reviewCount={reviewCount}
                        />
                    </VStack>
                </VStack>

                <HStack w="$full" justifyContent="center">
                    <Pressable onPress={onPress}>
                        <RatingPrice price={price} />
                    </Pressable>
                </HStack>
            </Card>
        </Pressable>
    );
};
