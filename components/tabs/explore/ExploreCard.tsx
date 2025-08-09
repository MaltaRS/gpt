import { useState } from "react";
import { Colors } from "@/constants/Colors";
import  {Text, Title, Caption, Heading, Label, Paragraph  } from "@/components/typography";

import { ViewStyle } from "react-native";

import {
    Avatar,
    AvatarFallbackText,
    AvatarImage,
    Card,
    HStack,
    VStack,
    Pressable,
    Box,
    Image,
    AvatarBadge,
} from "@/gluestackComponents";

import { Heart } from "lucide-react-native";
import Svg, { Path, Defs, ClipPath, Rect, G } from "react-native-svg";

import MaterialIcons from "@expo/vector-icons/MaterialIcons";

import DimberLogo2 from "@/assets/icons/icon.png";

import { formatCentsToMoney } from "@/utils/money";
import { useQueryClient } from "@tanstack/react-query";

export type RatingExploreCardProps = {
    id: string;
    icon: string;
    name: string;
    tags: string[];
    price: string;
    verifiedAt?: string | null ;
    isChecked: boolean;
    isOnline: boolean;
    liked: boolean;
    averageRating?: number;
    ratingCount: number;
    createdAt?: string;
    onLike: (id: string, newLikedState: boolean) => Promise<void>;
    onPress: () => void;
    style?: ViewStyle;
    [key: string]: any; 
};

const RatingCardAvatar = ({
    name,
    imageLink,
    isOnline,
}: {
    name: string;
    imageLink: string;
    isOnline: boolean;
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
        {isOnline && <AvatarBadge bgColor="#339058" />}
    </Avatar>
);


// SVG de estrela igual ao ReviewStars, mas para React Native
const StarIcon = ({
    filled,
    half,
    size = 12,
}: {
    filled: boolean;
    half: boolean;
    size?: number;
}) => {
    if (half) {
        return (
            <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
                <Defs>
                    <ClipPath id="halfClipSmall">
                        <Rect x="0" y="0" width="12" height="24" />
                    </ClipPath>
                </Defs>
                {/* Fundo cinza */}
                <Path
                    d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
                    fill="#E5E7EB"
                />
                {/* Metade esquerda preenchida */}
                <G clipPath="url(#halfClipSmall)">
                    <Path
                        d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
                        fill="#FFD700"
                    />
                </G>
            </Svg>
        );
    }
    if (filled) {
        return (
            <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
                <Path
                    d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
                    fill="#FFD700"
                />
            </Svg>
        );
    }
    return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            <Path
                d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
                fill="#E5E7EB"
            />
        </Svg>
    );
};

const RatingStars = ({
    rating,
    reviewCount,
}: {
    rating?: number;
    reviewCount: number;
}) => {
    const validRating =
        typeof rating === "number" && !isNaN(rating) ? rating : 0;
    const renderStars = () => {
        const stars = [];
        for (let i = 0; i < 5; i++) {
            const starValue = i + 1;
            let filled = validRating >= starValue;
            let half = !filled && validRating >= i + 0.5;
            stars.push(
                <StarIcon key={i} filled={filled} half={half} size={12} />,
            );
        }
        return stars;
    };
    return (
        <VStack alignItems="center" gap="$1" mt="$1">
            <HStack gap="xs">{renderStars()}</HStack>
            <HStack alignItems="center" gap="$1">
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
        elevation={0}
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
        top={2}
        left={0}
        zIndex={15}
        bg="#FF6B35"
        borderRadius="$full"
        px="$2"
        py="$1"
        elevation={3}
    >
        <Text
            fontSize={8}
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
        bg="#00a8ff"
        borderRadius="$full"
        py={8}
        px="$2"
        mt="$1"
        mb={7}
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
    isOnline: boolean,
    tags,
    price,
    liked: initialLiked,
    averageRating,
    ratingCount,
    createdAt,
    verifiedAt,
    onLike,
    onPress,
    style,
    ...rest
}: RatingExploreCardProps) => {
    const queryClient = useQueryClient();
 console.log("Valor de verifiedAt para", name, "=>", verifiedAt);
    const [liked, setLiked] = useState(initialLiked);
    const showNewBadge = isNewUser(createdAt);

    // ---- VERIFICAÇÃO (apenas lógica de verificado) ----
    const isVerified =
        (typeof verifiedAt === "string" && verifiedAt.trim().length > 0) ||
        verifiedAt === true;
    // ----------------------------------------------------

    const handleLike = async () => {
        const previousLiked = liked;
        setLiked(!previousLiked);

        queryClient.invalidateQueries({
            queryKey: ["favoritesUsers"],
        });

        try {
            await onLike(id, !previousLiked);
        } catch (error) {
            console.error("Failed to update like status:", error);
            setLiked(previousLiked);
        }
    };

    return (
        <Pressable mb={2} ml={2} style={style} {...rest}>
            <Card
                variant="ghost"
                p="$1"
                bgColor="#FFF"
                borderColor="$gray200"
                borderWidth={0.8}
                rounded="$xl"
                elevation={0}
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
                                <Title
                                    numberOfLines={1}
                                    maxWidth={250}
                                >
                                    {name}
                                </Title>
                            </Pressable>
                            {isVerified && (
                                <MaterialIcons
                                    name="verified"
                                    size={12}
                                    color={Colors.primaryDefault}
                                    style={{ marginTop: 2}}
                                />
                            )}
                        </HStack>

                        <Text
                            size="xs"
                            color="$gray500"
                            textAlign="center"
                            numberOfLines={1}
                        >
                            {tags.length > 0
                                ? tags.slice(0, 2).join(", ")
                                : "Sem categorias"}
                        </Text>

                        <RatingStars
                            rating={averageRating}
                            reviewCount={ratingCount}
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
