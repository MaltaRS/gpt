import { useState, useMemo } from "react";
import type { ViewStyle } from "react-native";
import { Heart } from "lucide-react-native";
import { useQueryClient } from "@tanstack/react-query";
import { Colors } from "@/constants/Colors";
import { ProfileName, Tag, Caption, Price } from "@/components/typography";
import RatingStars from "@/components/ui/RatingStars";
import { useTranslation } from "react-i18next";
import DimberLogoWhite from "@/assets/icons/dimberLogoWhite.svg";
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
} from "@/gluestackComponents";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { formatCentsToMoney } from "@/utils/money";

import { getGenderedName } from "@/utils/genderUtils";

export type ExploreCardProps = {
    id: string;
    icon: string;
    name: string;
    tags: string[]; // nomes-base (ex.: "advogado", "professor de música")
    gender?: "MALE" | "FEMALE"; // gênero do perfil exibido
    price: number | string;
    averageRating?: number;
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
        position="absolute"
        top={-4}
        right={1}
        zIndex={10}
        rounded="$full"
        p="$1.5"
        bgColor="$gray50"
        shadowColor="$gray600"
        shadowOffset={{ width: 0, height: 3 }}
        shadowOpacity={0.15}
        shadowRadius={4}
        elevation={4}
        accessibilityRole="button"
        accessibilityLabel={
            liked
                ? t("exploreCard.removeFavorite")
                : t("exploreCard.addFavorite")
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
        top={0}
        left={4}
        zIndex={15}
        bgColor="$orange500"
        borderRadius={20}
        px="$2"
        py="$1"
        elevation={2}
        pointerEvents="none"
    >
        <Caption size="2xs" weight="semibold" color="$white" textAlign="center">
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

const CardAvatar = ({
    name,
    imageLink,
    isOnline,
    t,
}: {
    name: string;
    imageLink?: string;
    isOnline?: boolean;
    t: (key: string, params?: any) => string;
}) => (
    <Avatar size="2xl" position="relative" mb="$1" bgColor="$gray200">
        <AvatarFallbackText size="2xl">{name}</AvatarFallbackText>
        {imageLink ? (
            <AvatarImage
                source={{ uri: imageLink }}
                alt={t("exploreCard.profilePhotoAlt", { name })}
            />
        ) : null}
        {isOnline && <AvatarBadge />}
    </Avatar>
);

const PricePill = ({
    price,
    t,
}: {
    price: number | string;
    t: (key: string) => string;
}) => (
    <Box
        bgColor={Colors.primaryDefault}
        borderRadius="$full"
        py="$2"
        px="$1"
        mt="$1"
        mb={4}
        w="$full"
        maxWidth={190}
        shadowColor="#000000"
        shadowOffset={{ width: 0, height: 3 }}
        shadowOpacity={0.15}
        shadowRadius={4}
        elevation={4}
    >
        <HStack
            alignItems="center"
            justifyContent="space-between"
            gap="$4"
            paddingLeft={12}
            paddingRight={12}
        >
            <DimberLogoWhite width={22} height={20} marginBottom={-2} />
            <HStack>
                <Price>{formatCentsToMoney(Number(price))}</Price>
            </HStack>
        </HStack>
    </Box>
);

export const ExploreCard = ({
    id,
    icon,
    name,
    tags,
    gender, // usamos aqui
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
    const { t } = useTranslation();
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
            console.error(t("exploreCard.likeUpdateError"), e);
            setLiked(prev);
        }
    };

    const renderedTags = useMemo(() => {
        if (!tags || tags.length === 0) return [];
        if (!gender) return tags.slice(0, 2); // se não tiver gênero, mantém como veio
        return tags
            .slice(0, 2)
            .map((tagName) => getGenderedName(tagName, gender));
    }, [tags, gender]);

    console.log("renderedTags", renderedTags, name, gender);

    return (
        <Pressable style={style} {...rest}>
            <Card
                variant="ghost"
                p="$2"
                bgColor="$white"
                borderColor="$gray200"
                borderWidth={0.8}
                rounded={14}
                shadowColor="$gray400"
                shadowOffset={{ width: 0, height: 3 }}
                shadowOpacity={0.15}
                shadowRadius={8}
                elevation={5}
                overflow="hidden"
                position="relative"
            >
                <VStack alignItems="center" mt="$1" gap="$1">
                    <Pressable onPress={onPress} px="$2" position="relative">
                        <CardAvatar
                            name={name}
                            imageLink={icon}
                            isOnline={isOnline}
                            t={t}
                        />
                        {showNewBadge && <NewUserBadge t={t} />}
                    </Pressable>

                    <RatingLikeButton
                        liked={liked}
                        onPress={handleLike}
                        t={t}
                    />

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

                        <Tag
                            textAlign="center"
                            numberOfLines={1}
                            style={{ maxWidth: 250 }}
                        >
                            {renderedTags.length > 0
                                ? renderedTags.join(", ")
                                : t("exploreCard.noCategories")}
                        </Tag>

                        <RatingStars
                            variant="stacked"
                            rating={averageRating}
                            reviewCount={ratingCount}
                        />
                    </VStack>
                </VStack>

                <HStack w="$full" justifyContent="center">
                    <Pressable onPress={onPress}>
                        <PricePill price={price} t={t} />
                    </Pressable>
                </HStack>
            </Card>
        </Pressable>
    );
};
