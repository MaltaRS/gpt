import type { ViewStyle } from "react-native";

import Svg, { Path, Defs, ClipPath, Rect, G } from "react-native-svg";

import {
    HStack,
    Avatar,
    AvatarFallbackText,
    AvatarImage,
    VStack,
    Text,
    Pressable,
    Box,
} from "@/gluestackComponents";

import { MaterialIcons } from "@expo/vector-icons";
import { formatCentsToMoney } from "@/utils/money";

export type SavedCardListItemProps = {
    id: string;
    icon: string;
    name: string;
    tags: string[];
    price: number;
    averageRating: number;
    ratingCount: number;
    onPress: () => void;
    isChecked?: boolean;
    createdAt?: string;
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
                <Path
                    d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
                    fill="#E5E7EB"
                />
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
        const stars = [] as React.ReactNode[];
        for (let i = 0; i < 5; i++) {
            const starValue = i + 1;
            const filled = validRating >= starValue;
            const half = !filled && validRating >= i + 0.5;
            stars.push(
                <StarIcon key={i} filled={filled} half={half} size={10} />,
            );
        }
        return stars;
    };

    return (
        <HStack alignItems="center" gap="$1">
            <HStack space="2xs">{renderStars()}</HStack>
            <HStack alignItems="center" gap="$1">
                <Text size="xs" color="$gray700" fontWeight="$bold">
                    {validRating.toFixed(1)}
                </Text>
                <Text size="xs" color="$gray500">
                    ({reviewCount}{" "}
                    {reviewCount === 1 ? "avaliação" : "avaliações"})
                </Text>
            </HStack>
        </HStack>
    );
};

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
        elevation={3}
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
    <Text
        fontSize="$xs"
        fontFamily="$Inter_600SemiBold"
        color="#FFF"
        textAlign="center"
    >
        {formatCentsToMoney(Number(price))}
    </Text>
);

const isNewUser = (createdAt?: string): boolean => {
    if (!createdAt) return false;

    const userCreationDate = new Date(createdAt);
    const currentDate = new Date();
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(currentDate.getMonth() - 1);

    return userCreationDate > oneMonthAgo;
};

export const SavedCardListItem = ({
    id,
    icon,
    name,
    isChecked,
    tags,
    price,
    averageRating,
    ratingCount,
    createdAt,
    onPress,
    style,
    ...rest
}: SavedCardListItemProps) => {
    const showNewBadge = isNewUser(createdAt);

    return (
        <Pressable {...rest} onPress={onPress} style={style}>
            <HStack
                gap="$2"
                justifyContent="center"
                alignItems="center"
                pr="$0"
                pl="$0"
            >
                <HStack gap="$3" alignItems="center" flex={1}>
                    <Avatar
                        width={64}
                        height={64}
                        rounded="$full"
                        bgColor="$gray200"
                    >
                        <AvatarFallbackText fontSize={24}>
                            {name}
                        </AvatarFallbackText>
                        {icon && (
                            <AvatarImage
                                source={{ uri: icon }}
                                alt={`Foto de perfil de ${name}`}
                            />
                        )}
                    </Avatar>

                    <VStack
                        justifyContent="space-between"
                        borderBottomWidth="$1"
                        borderColor="$gray100"
                        flex={1}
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
                                    <Text
                                        size="sm"
                                        fontFamily="$Inter_600SemiBold"
                                        color="$gray800"
                                        lineHeight="$sm"
                                    >
                                        {name}
                                    </Text>
                                    {isChecked && (
                                        <MaterialIcons
                                            name="verified"
                                            size={22}
                                            color="#00A8FF"
                                            style={{ marginLeft: 6 }}
                                        />
                                    )}
                                </HStack>

                                <Text
                                    fontSize="$xs"
                                    flexWrap="wrap"
                                    color="$gray500"
                                    lineHeight={14}
                                    fontFamily="$Inter_400Regular"
                                >
                                    {tags && tags.length > 0
                                        ? tags.slice(0, 2).join(", ")
                                        : "Nenhuma categoria"}
                                </Text>

                                <RatingStars
                                    rating={averageRating}
                                    reviewCount={ratingCount}
                                />
                            </VStack>

                            <HStack
                                alignItems="center"
                                justifyContent="center"
                                width={72}
                                height={32}
                                bg="#00a8ff"
                                borderRadius={7}
                            >
                                <RatingPrice price={String(price)} />
                            </HStack>
                        </HStack>
                    </VStack>
                </HStack>
            </HStack>
            {showNewBadge && <NewUserBadge />}
        </Pressable>
    );
};
