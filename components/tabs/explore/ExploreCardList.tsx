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
  Icon,
} from "@/gluestackComponents";

import { Heart } from "lucide-react-native";

/* ==================== Tipos ==================== */
type Gender = "MALE" | "FEMALE" | "TRANS_MALE" | "TRANS_FEMALE" | "NON_BINARY";
type PronounsLike = string | { code?: string; label?: string } | null | undefined;

export type ExploreCardListProps = {
  id: string;
  icon: string;
  name: string;
  tags: string[];
  price: number;
  averageRating: number;
  ratingCount: number;
  createdAt?: string;
  gender?: Gender | string | null;
  pronouns?: "HE" | "SHE" | string | { code?: "HE" | "SHE"; label?: string } | null;
  positionRank?: number;
  verifiedAt?: string | null;
  liked: boolean;
  isOnline: boolean;
  onLike: (id: string, newLikedState: boolean) => Promise<void>;
  onPress: () => void;
  style?: ViewStyle;
  [key: string]: any;
};

/* ==================== Helpers (pronouns + texto) ==================== */
function extractPronounsString(p: unknown): string {
  try {
    if (p == null) return "";
    if (typeof p === "string") return p.trim();
    // @ts-ignore acesso defensivo
    const code = typeof p?.code === "string" ? p.code : undefined;
    // @ts-ignore
    const label = typeof p?.label === "string" ? p.label : undefined;
    return String(code ?? label ?? "").trim();
  } catch {
    return "";
  }
}
function pronounsToGender(p: unknown): Gender | undefined {
  const s = extractPronounsString(p).toLowerCase();
  if (s === "he") return "MALE";
  if (s === "she") return "FEMALE";
  return undefined;
}
function getEffectiveGender(pronouns: PronounsLike, gender?: Gender | string | null): Gender | undefined {
  const fromPronouns = pronounsToGender(pronouns);
  if (fromPronouns) return fromPronouns;

  if (!gender) return undefined;
  const s = String(gender).trim().toUpperCase();
  if (s === "MALE" || s === "FEMALE" || s === "NON_BINARY") return s as Gender;
  if (s === "TRANS_MALE") return "MALE";
  if (s === "TRANS_FEMALE") return "FEMALE";
  return undefined;
}
// Remove artigo inicial (pt): o, a, os, as
function stripLeadingArticle(label: string): string {
  return label.replace(/^\s*(o|a|os|as)\s+/i, "");
}

/* ==================== Subcomponentes ==================== */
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
    p="$2"
    bg="$transparent"
    mr="$2"
    elevation={0}
    accessibilityRole="button"
    accessibilityLabel={
      liked ? t("exploreCard.removeFavorite") : t("exploreCard.addFavorite")
    }
  >
    <Icon as={Heart} size="sm" color={liked ? "$rose400" : "$gray300"} fill={liked ? "$rose400" : "none"} />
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

/* ==================== Componente principal ==================== */
export const ExploreCardList = ({
  id,
  icon,
  name,
  verifiedAt,
  tags,
  price,
  gender,
  pronouns,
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

  // === prioridade: pronouns (HE/SHE) → gender ===
  const pronounsStr = extractPronounsString(pronouns);
  const hasPronouns = pronounsStr.length > 0;
  const pronounsGender = hasPronouns ? pronounsToGender(pronouns) : undefined;
  const effectiveGender = getEffectiveGender(pronouns, gender);

  const renderedTags = useMemo(() => {
    if (!tags || tags.length === 0) return [];
    const safeGender = (effectiveGender ?? "NON_BINARY") as any;
    const out = tags
      .slice(0, 2)
      .map((tag) => stripLeadingArticle(getLocalizedSubcategoryLabel(tag, safeGender, t)));

    if (__DEV__) {
      console.debug("[ExploreCardList] tags resolved", {
        id,
        rawTags: tags,
        effectiveGender: safeGender,
        renderedTags: out,
      });
    }
    return out;
  }, [tags, effectiveGender, t]);

  const handleLike = useCallback(() => {
    setLiked((prev) => {
      const next = !prev;

      if (__DEV__) {
        console.debug("[ExploreCardList] like toggle", { id, prev, next });
      }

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
            borderColor="$border"
            flex={1}
            py="$2"
          >
            <HStack alignItems="center" justifyContent="space-between" mb="$2" gap="$0" flex={1}>
              <VStack gap={2} flex={1}>
                <HStack alignItems="center">
                  <ProfileName size="md" style={{ flexShrink: 1 }} numberOfLines={1}>
                    {name}
                  </ProfileName>

                  {isVerified && (
                    <Icon
                      as={MaterialIcons}
                      name="verified"
                      size="xs"
                      color="$primaryDefault"
                      style={{ marginLeft: 4 }}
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
                py="$2"
                px="$1"
                maxWidth={86}
                w="$full"
                bg="$primaryDefault"
                borderRadius="$full"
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
