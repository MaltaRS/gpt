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
} from "@/gluestackComponents";

import MaterialIcons from "@expo/vector-icons/MaterialIcons";

import { Heart } from "lucide-react-native";

import { formatLastAccess } from "@/utils/dateFormat";

interface ProfileHeaderProps {
    name: string;
    username: string;
    icon?: string | null;
    bio?: string | null;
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

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({
    name,
    username,
    icon,
    bio,
    lastAccessAt,
    verifiedAt,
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

    return (
        <VStack width="100%" gap="$1">
            <HStack
                width="100%"
                justifyContent="space-between"
                alignItems="center"
            >
                <HStack px="$1" flex={1} alignItems="center" gap="$4">
                    <Avatar width={82} height={82}>
                        <AvatarFallbackText fontSize="$2xl">
                            {name}
                        </AvatarFallbackText>
                        <AvatarImage
                            source={{ uri: icon || undefined }}
                            alt={name}
                        />
                    </Avatar>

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
                            <MaterialIcons
                                name="verified"
                                size={14}
                                color={Colors.primaryDefault}// mesmo tom do botão "enviar mensagem"
                            />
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

                {/* Ações à direita */}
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
