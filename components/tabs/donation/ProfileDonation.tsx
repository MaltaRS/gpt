import { useRouter } from "expo-router";
import { Colors } from "@/constants/Colors";

import {
  HStack,
  VStack,
  Text,
  Avatar,
  AvatarImage,
  AvatarFallbackText,
} from "@/gluestackComponents";

import MaterialIcons from "@expo/vector-icons/MaterialIcons";

interface ProfileHeaderProps {
  name: string;
  /** URL da imagem vinda do servidor */
  image?: string | null;
  bio?: string | null;
  onPayments?: () => void;
  onReport?: () => void;
  donationInstitutionsId?: string;
  categories?: string[];
  city?: string;
  state?: string;
}

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  name,
  image,
  bio,
  categories,
  city,
  state,
}) => {
  const router = useRouter();

  return (
    <VStack width="100%" gap="$1" px="$1">
      <HStack width="100%" justifyContent="space-between" alignItems="center">
        <HStack flex={1} alignItems="center" gap="$4">
          <Avatar size="xl" rounded="$lg" bg="#fff">
            {image ? (
              <AvatarImage bg="#fff"
                source={{ uri: image }}
                alt={name}
                style={{
                  width: "100%",
                  height: "100%",
                  borderRadius: 12,
                }}
              />
            ) : (
              <AvatarFallbackText>
                {name.charAt(0)}
              </AvatarFallbackText>
            )}
          </Avatar>

          <VStack>
            <HStack alignItems="center" gap="$1">
              <Text
                fontFamily="$Inter_600SemiBold"
                size="md"
                lineHeight="$sm"
                color="$gray800"
              >
                {name}
              </Text>
              <MaterialIcons
                name="verified"
                size={18}
                color={Colors.primaryDefault}
              />
            </HStack>

            {categories?.length ? (
              <Text
                fontFamily="$Inter_500Medium"
                size="xs"
                lineHeight="$xs"
                color="$gray600"
              >
                {categories.join(", ")}
              </Text>
            ) : null}

            {(city || state) && (
              <Text
                fontFamily="$Inter_400Regular"
                size="xs"
                color="$gray500"
              >
                {city}
                {state ? ` - ${state}` : ""}
              </Text>
            )}
          </VStack>
        </HStack>
      </HStack>

      {bio && (
        <Text
          mt="4"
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
