import { useRouter } from "expo-router";
import { Colors } from "@/constants/Colors";

import {
    HStack,
    VStack,
    Text,
    Avatar,
    AvatarImage,
    AvatarFallbackText,
    Pressable,
    Box,
} from "@/gluestackComponents";

import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Heart } from "lucide-react-native";

import { formatLastAccess } from "@/utils/dateFormat";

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


    const NewUserBadge = () => (
        <Box
            position="absolute"
            top={4}
            left={-2}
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
                        </Avatar>
                    </Box>
                    {/* ---------------------------------------------------------------- */}

                    <VStack>
                        <HStack alignItems="center" gap="$1">
                            <Text
                                fontFamily="$Inter_600SemiBold"
                                fontSize="$md"
                                lineHeight="$sm"
                                color="$gray800"
                            >
                                {name}
                            </Text>
                            {verifiedAt && (
                                <MaterialIcons
                                    name="verified"
                                    size={14}
                                    color={Colors.primaryDefault}
                                />
                            )}
                        </HStack>

                        <Text
                            fontFamily="$Inter_500Medium"
                            fontSize={13}
                            lineHeight="$sm"
                            color="$gray600"
                        >
                            @{username}
                        </Text>

                        {lastAccessAt && (
                            <Text
                                fontFamily="$Inter_400Regular"
                                fontSize={12}
                                lineHeight="$sm"
                                color="$gray500"
                            >
                                Última conexão {formatLastAccess(lastAccessAt)}
                            </Text>
                        )}
                    </VStack>
                </HStack>

                {/* Ações à direita (inalterado) */}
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
                <Text
                    mt={4}
                    fontFamily="$Inter_400Regular"
                    fontSize="$sm"
                    color="$gray700"
                    lineHeight={20}
                >
                    {bio}
                </Text>
            )}
        </VStack>
    );
};
