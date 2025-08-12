import { useRouter } from "expo-router";
import { Colors } from "@/constants/Colors";

import {
    HStack,
    VStack,
    Avatar,
    AvatarImage,
    AvatarFallbackText,
    Pressable,
    Box,
    AvatarBadge,
} from "@/gluestackComponents";

import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Heart } from "lucide-react-native";
import {
    Caption,
    Paragraph,
    ProfileName,
    TagText,
} from "@/components/typography";

import { formatLastAccess } from "@/utils/dateFormat";
import { useOnlineUsersStore } from "@/stores/onlineUsersStore";

interface ProfileHeaderProps {
    name: string;
    username: string;
    icon?: string | null;
    bio?: string | null;
    createdAt?: string | null;
    lastAccessAt?: string | null;
    verifiedAt?: string | null;
    shouldGetUserData?: boolean;
    onFavorite?: () => void;
    isFavorited?: boolean;
    onBlock?: () => void;
    onPayments?: () => void;
    onReport?: () => void;
    isBlocked?: boolean;
    userId?: string;
}

/** ---- NEW USER: helper hoisted (function declaration) ---- */
function isNewUser(createdAt?: string | null): boolean {
    if (!createdAt) return false;
    const userCreationDate = new Date(createdAt);
    const currentDate = new Date();
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(currentDate.getMonth() - 1);
    return userCreationDate > oneMonthAgo;
}
/** -------------------------------------------------------- */

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({
    name,
    username,
    icon,
    bio,
    lastAccessAt,
    verifiedAt,
    createdAt,
    shouldGetUserData = false,
    onFavorite,
    isFavorited,
    onBlock,
    onPayments,
    onReport,
    isBlocked,
    userId,
}) => {
    const router = useRouter();
    const showNewBadge = isNewUser(createdAt || undefined);
    const onlineUsers = useOnlineUsersStore((state) => state.onlineUsers);
    const isOnline = onlineUsers.includes(Number(userId));

    const NewUserBadge = () => (
        <Box
            position="absolute"
            top={2}
            left={-2}
            zIndex={15}
            bgColor="$orange500"
            borderRadius="$full"
            px="$1.5"
            py="$0"
            elevation={3}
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

    return (
        <VStack width="100%" gap="$1">
            <HStack
                width="100%"
                justifyContent="space-between"
                alignItems="center"
            >
                <HStack px="$1" flex={1} alignItems="center" gap="$4">
                    <Box position="relative" width={82} height={82}>
                        {showNewBadge && <NewUserBadge />}
                        <Avatar width={82} height={82}>
                            <AvatarFallbackText fontSize="$2xl">
                                {name}
                            </AvatarFallbackText>
                            <AvatarImage
                                source={icon ? { uri: icon } : undefined}
                                alt={name}
                            />
                            {isOnline ? (
                                <AvatarBadge bgColor="$positive" />
                            ) : null}
                        </Avatar>
                    </Box>

                    <VStack>
                        <HStack alignItems="center" gap="$1">
                            <ProfileName>{name}</ProfileName>
                            {verifiedAt && (
                                <MaterialIcons
                                    name="verified"
                                    size={12}
                                    color={Colors.primaryDefault}
                                />
                            )}
                        </HStack>

                        <TagText size="sm" color="$gray500">
                            @{username}
                        </TagText>

                        {lastAccessAt && (
                            <Paragraph size="xs" color="$gray500">
                                Última conexão {formatLastAccess(lastAccessAt)}
                            </Paragraph>
                        )}
                    </VStack>
                </HStack>

                {!shouldGetUserData ? (
                    <Pressable
                        onPress={() => router.push("/editprofile")}
                        borderRadius="$full"
                        p="$3"
                        alignItems="center"
                        justifyContent="center"
                        mx="$10"
                        mb="$2"
                        borderWidth={1}
                        borderColor="$gray200"
                    >
                        <MaterialIcons
                            name="edit"
                            size={18}
                            color={Colors.gray800}
                        />
                    </Pressable>
                ) : (
                    <Pressable
                        onPress={onFavorite}
                        borderRadius="$full"
                        p="$2"
                        alignItems="center"
                        justifyContent="center"
                        borderWidth={1}
                        borderColor="$gray200"
                        mx="$10"
                    >
                        <Heart
                            size={18}
                            color={isFavorited ? "#ea5f82" : "#D1D5DB"}
                            fill={isFavorited ? "#ea5f82" : "none"}
                        />
                    </Pressable>
                )}
            </HStack>

            {bio && (
                <Paragraph mt={4} size="sm">
                    {bio}
                </Paragraph>
            )}
        </VStack>
    );
};
