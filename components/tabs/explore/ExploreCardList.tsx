import { getLocalizedSubcategoryLabel } from "@/utils/subcategoryI18n";
import { useState, useCallback, useMemo } from "react";
import type { ViewStyle } from "react-native";
import { useQueryClient } from "@tanstack/react-query";
import RatingStars from "@/components/ui/RatingStars";
import { useTranslation } from "react-i18next";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { formatCentsToMoney } from "@/utils/money";

import {
  Caption,
  Tag,
  Label,
  ProfileName,
  Price,
} from "@/components/typography";

import {
  HStack,
  Avatar,
  AvatarFallbackText,
  AvatarImage,
  VStack,
  Pressable,
  Box,
  AvatarBadge,
  Icon, // usar Icon do Gluestack para aceitar tokens
} from "@/gluestackComponents";

import { Heart } from "lucide-react-native";

export type ExploreCardListProps = {
  id: string;
  icon: string;
  name: string;
  tags: string[];
  price: number;
  averageRating: number; // 0–5
  ratingCount: number;
  createdAt?: string;
  gender?: "MALE" | "FEMALE" | "TRANS_MALE" | "TRANS_FEMALE" | string | null;
  pronouns?: "HE" | "SHE" | string | null;
  positionRank?: number;
  verifiedAt?: string | null;
  liked: boolean;
  isOnline: boolean;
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
    hitSlop={8}
    zIndex={10}
    rounded="$full"
    p="$1.5"
    bg="$background50"
    mr="$2"
    elevation={0}
    accessibilityRole="button"
    accessibilityLabel={
      liked ? t("exploreCard.removeFavorite") : t("exploreCard.addFavorite")
    }
  >
    <Icon
      as={Heart}
      size="xs"
      color={liked ? "$rose400" : "$gray300"}
      // @ts-ignore – Gluestack encaminha para o svg
      fill={liked ? "$rose400" : "none"}
    />
  </Pressable>
);

const NewUserBadge = ({ t }: { t: (key: string) => string }) => (
  <Box
    position="absolute"
    top={10}
    left={0}
    zIndex={15}
    bg="$orange500"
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
      {t("exploreCard.newBadge")}
    </Caption>
  </Box>
);

const isNewUser = (createdAt?: string): boolean => {
  if (!createdAt) return false;
  const created = new Date(createdAt).getTime();
  if (!Number.isFinite(created)) return false;
  const THIRTY_DAYS = 30 * 24 * 60 * 60 * 1000;
  return Date.now() - created < THIRTY_DAYS;
};

// --- helpers ---

// Inferência estrita: HE -> MALE; SHE -> FEMALE (case-insensitive)
function inferGenderFromPronounsStrict(
  p?: "HE" | "SHE" | string | null
): "MALE" | "FEMALE" | undefined {
  if (!p) return;
  const s = String(p).trim().toLowerCase();
  if (s === "he") return "MALE";
  if (s === "she") return "FEMALE";
  return;
}

// Remove artigo inicial em PT: o, a, os, as
function stripLeadingArticle(label: string): string {
  return label.replace(/^\s*(o|a|os|as)\s+/i, "");
}

export const ExploreCardList = ({
  id,
  icon,
  name,
  verifiedAt,
  tags,
  price,
  gender,
  pronouns,            // <<< agora usamos pronouns
  averageRating,
  ratingCount,
  createdAt,
  positionRank,
  isOnline,
  onPress,
  style,
  liked: initialLiked,
  onLike,
  ...rest
}: ExploreCardListProps) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [liked, setLiked] = useState(initialLiked);
  const showNewBadge = isNewUser(createdAt);
  const isVerified = !!verifiedAt;

  // prioridade: pronouns quando vier; senão, usa gender
  const hasPronouns =
    pronouns !== null &&
    pronouns !== undefined &&
    String(pronouns).trim() !== "";

  const pronounsGender = hasPronouns
    ? inferGenderFromPronounsStrict(pronouns)
    : undefined;

  const effectiveGender =
    (hasPronouns ? pronounsGender : undefined) ?? (gender as any);

  const renderedTags = useMemo(() => {
    if (!tags || tags.length === 0) return [];
    const out = tags
      .slice(0, 2)
      .map((tag) =>
        stripLeadingArticle(
          getLocalizedSubcategoryLabel(tag, effectiveGender as any, t)
        )
      );

    return out;
  }, [tags, effectiveGender, t]);

  const handleLike = useCallback(() => {
    setLiked((prev) => {
      const next = !prev;



      // invalidação otimista
      queryClient.invalidateQueries({ queryKey: ["favoritesUsers"] });

      (async () => {
        try {
          await onLike(id, next);
        } catch (error) {
          console.error(t("exploreCard.likeUpdateError"), error);
          setLiked(prev); // rollback
        }
      })();

      return next;
    });
  }, [id, onLike, queryClient, t]);

  return (
    <Pressable
      {...rest}
      onPress={onPress}
      style={style}
      accessibilityRole="button"
      accessibilityLabel={t("exploreCard.openProfileAlt", { name })}
    >
      <HStack gap="$2" justifyContent="center" alignItems="center" pr="1" pl="2" p="$2">
        <HStack gap="$3" alignItems="center" flex={1}>
          <Avatar size="xl">
            <AvatarFallbackText>{name}</AvatarFallbackText>
            {!!icon && (
              <AvatarImage
                source={{ uri: icon }}
                alt={t("exploreCard.profilePhotoAlt", { name })}
              />
            )}
            {isOnline && <AvatarBadge />}
          </Avatar>

          {typeof positionRank === "number" && (
            <Box
              position="absolute"
              top={-6}
              right={-6}
              bg="$primaryDefault"
              px="$2"
              py="$1"
              minWidth={22}
              height={18}
              borderBottomLeftRadius={8}
              borderTopRightRadius={10}
              zIndex={10}
              alignItems="center"
              justifyContent="center"
              pointerEvents="none"
            >
              <Label size="xs" weight="bold" color="$white" textAlign="center">
                {positionRank}º
              </Label>
            </Box>
          )}

          <VStack
            justifyContent="space-between"
            borderBottomWidth="$1"
            borderColor="$gray100"
            flex={1}
            py="$2"
          >
            <HStack alignItems="center" justifyContent="space-between" mb="$2" gap="$2" flex={1}>
              <VStack gap={2} flex={1}>
                <HStack alignItems="center">
                  <ProfileName style={{ flexShrink: 1 }} numberOfLines={1}>
                    {name}
                  </ProfileName>

                  {isVerified && (
                    <Icon
                      as={MaterialIcons}
                      name="verified"
                      size="xs"
                      color="$primaryDefault"
                      style={{ marginLeft: 4, marginTop: 2 }}
                    />
                  )}
                </HStack>

                <Tag numberOfLines={1}>
                  {renderedTags.length > 0
                    ? renderedTags.join(", ")
                    : t("exploreCard.noCategories")}
                </Tag>

                <RatingStars
                  rating={Number.isFinite(averageRating) ? averageRating : 0}
                  reviewCount={ratingCount ?? 0}
                />
              </VStack>

              <RatingLikeButton liked={liked} onPress={handleLike} t={t} />

              <HStack
                alignItems="center"
                justifyContent="center"
                width={82}
                py="$2"
                bg="$primaryDefault"
                borderRadius="$full"
                shadowColor="$black"
                shadowOffset={{ width: 0, height: 3 }}
                shadowOpacity={0.15}
                shadowRadius={4}
                elevation={4}
              >
                <Price variant="list">
                  {formatCentsToMoney(Number.isFinite(price) ? price : 0)}
                </Price>
              </HStack>
            </HStack>
          </VStack>
        </HStack>
      </HStack>

      {showNewBadge && <NewUserBadge t={t} />}
    </Pressable>
  );
};
