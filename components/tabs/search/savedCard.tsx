import type { ViewStyle } from "react-native";
import { Colors } from "@/constants/Colors";
import { Caption, TagText, ProfileName, Price } from "@/components/typography";
import RatingStars from "@/components/ui/RatingStars";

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

import { MaterialIcons } from "@expo/vector-icons";
import { formatCentsToMoney } from "@/utils/money";
import { useOnlineUsersStore } from "@/stores/onlineUsersStore";

export type SavedSearchCardProps = {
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
    liked: boolean;
    onLike: (id: string, newLikedState: boolean) => Promise<void>;
    style?: ViewStyle;
    [key: string]: any; // permite props extras
};

// ------------------ Badges ------------------
const NewUserBadge = () => (
    <Box
        position="absolute"
        top={6}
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
            Novo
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

export const SavedSearchCard = ({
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
    liked: initialLiked,
    onLike,
    style,
    ...rest
}: SavedSearchCardProps) => {
    // const queryClient = useQueryClient();
    // const [liked, setLiked] = useState(initialLiked);
    const showNewBadge = isNewUser(createdAt);

    // const handleLike = async () => {
    //   const previousLiked = liked;
    //   setLiked(!previousLiked);
    //
    //   queryClient.invalidateQueries({
    //     queryKey: ["favoritesUsers"],
    //   });
    //
    //   try {
    //     await onLike(id, !previousLiked);
    //   } catch (error) {
    //     console.error("Failed to update like status:", error);
    //     setLiked(previousLiked);
    //   }
    // };

    const onlineUsers = useOnlineUsersStore((state) => state.onlineUsers);

    const isOnline = onlineUsers.includes(Number(id));

    return (
        <Pressable {...rest} onPress={onPress} style={style}>
            <Pressable {...rest} onPress={onPress} style={style}>
                <HStack
                    gap="$2"
                    justifyContent="center"
                    alignItems="center"
                    pr="$0"
                    pl="$0"
                    padding="$2"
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
                            {isOnline ? (
                                <AvatarBadge bgColor="$positive" />
                            ) : null}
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
                                        <ProfileName
                                            style={{ flexShrink: 1 }}
                                            numberOfLines={1}
                                        >
                                            {name}
                                        </ProfileName>
                                        {isChecked && (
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

                                    <TagText numberOfLines={1}>
                                        {tags && tags.length > 0
                                            ? tags.slice(0, 2).join(", ")
                                            : "Nenhuma categoria"}
                                    </TagText>

                                    <RatingStars
                                        rating={averageRating}
                                        reviewCount={ratingCount}
                                    />
                                </VStack>

                                {/* <RatingLikeButton liked={liked} onPress={handleLike} /> */}

                                <HStack
                                    alignItems="center"
                                    justifyContent="center"
                                    width={72}
                                    height={32}
                                    bg="#00a8ff"
                                    borderRadius="$full"
                                >
                                    <Price
                                        size="xs"
                                        color="$white"
                                        textAlign="center"
                                        fontWeight="semibold"
                                    >
                                        {formatCentsToMoney(price)}
                                    </Price>
                                </HStack>
                            </HStack>
                        </VStack>
                    </HStack>
                </HStack>

                {showNewBadge && <NewUserBadge />}
            </Pressable>
        </Pressable>
    );
};
