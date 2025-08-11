import type { ViewStyle } from "react-native";
import { Colors } from "@/constants/Colors";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Heart } from "lucide-react-native";
import { Caption, TagText, Label, Text, ProfileName, Price } from "@/components/typography";
import RatingStars from "@/components/ui/RatingStars";

import Svg, { Path, Defs, ClipPath, Rect, G } from "react-native-svg";

import {
  HStack,
  Avatar,
  AvatarFallbackText,
  AvatarImage,
  VStack,
  Pressable,
  Box,
} from "@/gluestackComponents";

import { MaterialIcons } from "@expo/vector-icons";
import { formatCentsToMoney } from "@/utils/money";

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

const RatingCardAvatar = ({
  name,
  imageLink,
}: {
  name: string;
  imageLink: string;
}) => (
  <Avatar width={96} height={96} mt="$1" mb="$2" bg="#00a8ff25" position="relative">
    <AvatarFallbackText size="2xl">{name}</AvatarFallbackText>
    <AvatarImage
      width={96}
      height={96}
      source={imageLink ? { uri: imageLink } : undefined}
      alt={`Foto de perfil de ${name}`}
    />
  </Avatar>
);


const RatingLikeButton = ({
  liked,
  onPress,
}: {
  liked: boolean;
  onPress: () => void;
}) => (
  <Pressable
    onPress={onPress}
    zIndex={10}
    rounded="$full"
    p="$1.5"
    bgColor="$gray50"
    mr="$2"
    elevation={0}
    accessibilityRole="button"
    accessibilityLabel={liked ? "Remover dos favoritos" : "Adicionar aos favoritos"}
  >
    <Heart size={15} color={liked ? "#ea5f82" : "#D1D5DB"} fill={liked ? "#ea5f82" : "none"} />
  </Pressable>
);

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
    <Caption size="2xs" fontSize={6} weight="semibold" color="$white" textTransform="uppercase">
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

  return (
    <Pressable {...rest} onPress={onPress} style={style}>
      <Pressable {...rest} onPress={onPress} style={style}>
        <HStack gap="$2" justifyContent="center" alignItems="center" pr="$0" pl="$0" padding="$2">
          <HStack gap="$3" alignItems="center" flex={1}>
            <Avatar width={64} height={64} rounded="$full" bgColor="$gray200">
              <AvatarFallbackText fontSize={24}>{name}</AvatarFallbackText>
              {icon && <AvatarImage source={{ uri: icon }} alt={`Foto de perfil de ${name}`} />}
            </Avatar>

            <VStack justifyContent="space-between" borderBottomWidth="$1" borderColor="$gray100" flex={1}>
              <HStack alignItems="center" justifyContent="space-between" mb="$2" gap="$2" flex={1}>
                <VStack gap={2} flex={1}>
                  <HStack alignItems="center">
                    <ProfileName style={{ flexShrink: 1 }} numberOfLines={1} >
                      {name}
                    </ProfileName>
                    {isChecked && (
                      <MaterialIcons
                        name="verified"
                        size={12}
                        color={Colors.primaryDefault}
                        style={{ marginLeft: 4, marginTop: 2 }}
                      />
                    )}
                  </HStack>

                  <TagText numberOfLines={1}>
                    {tags && tags.length > 0 ? tags.slice(0, 2).join(", ") : "Nenhuma categoria"}
                  </TagText>

                  <RatingStars rating={averageRating} reviewCount={ratingCount} />
                </VStack>

                {/* <RatingLikeButton liked={liked} onPress={handleLike} /> */}

                <HStack alignItems="center" justifyContent="center" width={72} height={32} bg="#00a8ff" borderRadius="$full">
                  <Price size="xs" weight="semibold" color="$white" textAlign="center">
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
