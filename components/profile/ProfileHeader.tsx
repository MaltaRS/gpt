import { useRouter } from "expo-router";
import {
  HStack,
  VStack,
  Avatar,
  AvatarImage,
  AvatarFallbackText,
  Pressable,
  Box,
  AvatarBadge,
  Icon,
} from "@/gluestackComponents";

import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Heart } from "lucide-react-native";
import { Caption, Paragraph, ProfileName, Tag } from "@/components/typography";

import { useDateFormatters } from "@/utils/dateFormat";
import { useOnlineUsersStore } from "@/stores/onlineUsersStore";
import { useTranslation } from "react-i18next";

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

function isNewUser(createdAt?: string | null): boolean {
  if (!createdAt) return false;
  const userCreationDate = new Date(createdAt);
  const currentDate = new Date();
  const oneMonthAgo = new Date();
  oneMonthAgo.setMonth(currentDate.getMonth() - 1);
  return userCreationDate > oneMonthAgo;
}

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
  const { t } = useTranslation();
  const { formatLastAccess } = useDateFormatters();
  const router = useRouter();
  const showNewBadge = isNewUser(createdAt || undefined);
  const onlineUsers = useOnlineUsersStore((state) => state.onlineUsers);
  const isOnline = onlineUsers.includes(Number(userId));
  const isVerified = !!verifiedAt;

  const NewUserBadge = () => (
    <Box
      position="absolute"
      top={2}
      left={-2}
      zIndex={15}
      bg="$orange500"
      borderRadius="$full"
      px="$1.5"
      py="$0"
      elevation={3}
      pointerEvents="none"
    >
      <Caption
        size="2xs"
        fontSize={6}
        weight="semibold"
        color="$white"
        textTransform="uppercase"
      >
        {t("profileHeader.newBadge")}
      </Caption>
    </Box>
  );

  return (
    <VStack width="100%" gap="$1">
      <HStack width="100%" justifyContent="space-between" alignItems="center">
        <HStack px="$1" flex={1} alignItems="center" gap="$4">
          <Box position="relative" width={82} height={82}>
            {showNewBadge && <NewUserBadge />}
            <Avatar size="xl">
              <AvatarFallbackText size="2xl">{name}</AvatarFallbackText>
              <AvatarImage source={icon ? { uri: icon } : undefined} alt={name} />
              {isOnline ? <AvatarBadge /> : null}
            </Avatar>
          </Box>

          <VStack>
            <HStack alignItems="center" gap="$1">
              <ProfileName size="md">{name}</ProfileName>
              {isVerified && (
                <Icon as={MaterialIcons} name="verified" size="xs" color="$primaryDefault" />
              )}
            </HStack>

            <Tag size="sm" color="$text500">
              @{username}
            </Tag>

            {lastAccessAt && (
              <Paragraph size="xs" color="$text400">
                {t("profileHeader.lastConnection")} {formatLastAccess(lastAccessAt)}
              </Paragraph>
            )}
          </VStack>
        </HStack>

        {!shouldGetUserData ? (
          <Pressable
            onPress={() => router.push("/(profile)/(screens)/editprofile")}
            borderRadius="$full"
            p="$2"
            alignItems="center"
            justifyContent="center"
            mx="$10"
            mb="$2"
            borderWidth={1}
            bg="$primaryDefault"
            borderColor="$primaryDefault"
          >
            <Icon as={MaterialIcons} name="edit" size="sm" color="$text0" />
          </Pressable>
        ) : (
          <Pressable
            onPress={onFavorite}
            borderRadius="$full"
            p="$2"
            alignItems="center"
            justifyContent="center"
            mx="$10"
            bg="$transparent"
            accessibilityRole="button"
            accessibilityLabel={isFavorited ? t("profileHeader.unfavorite") : t("profileHeader.favorite")}
          >
            <Icon
              as={Heart}
              size="lg"
              color={isFavorited ? "$rose400" : "$gray300"}
              fill={isFavorited ? "$rose400" : "transparent"}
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
