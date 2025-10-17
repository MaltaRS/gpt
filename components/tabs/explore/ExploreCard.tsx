import { useState, useMemo } from "react";
import type { ViewStyle } from "react-native";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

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
  Icon,
  useToken,
} from "@/gluestackComponents";

import { Heart } from "lucide-react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import DimberLogoWhite from "@/assets/icons/dimberLogoWhite.svg";

import { ProfileName, Tag, Caption, Price } from "@/components/typography";
import RatingStars from "@/components/ui/RatingStars";
import { getLocalizedSubcategoryLabel } from "@/utils/subcategoryI18n";
import { formatCentsToMoney } from "@/utils/money";

/* ==================== Tipos ==================== */

type Gender = "MALE" | "FEMALE" | "TRANS_MALE" | "TRANS_FEMALE" | "NON_BINARY";
type PronounsLike = string | { code?: string; label?: string } | null | undefined;

export type ExploreCardProps = {
  id: string;
  icon: string;
  name: string;
  tags: string[];
  gender?: Gender | string | null;     // aceita TRANS_* e NON_BINARY
  pronouns?: PronounsLike;              // servidor envia HE/SHE (string) ou { code/label }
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

/* ==================== Helpers ==================== */

// extrai string segura dos pronomes
function extractPronounsString(p: PronounsLike): string {
  try {
    if (p == null) return "";
    if (typeof p === "string") return p.trim();
    const code = typeof p.code === "string" ? p.code : undefined;
    const label = typeof p.label === "string" ? p.label : undefined;
    return String(code ?? label ?? "").trim();
  } catch {
    return "";
  }
}

// HE → MALE | SHE → FEMALE
function pronounsToGender(p: PronounsLike): Gender | undefined {
  const s = extractPronounsString(p).toLowerCase();
  if (s === "he") return "MALE";
  if (s === "she") return "FEMALE";
  return undefined;
}

// prioriza pronouns; se vazio, usa gender
function getEffectiveGender(pronouns: PronounsLike, gender?: Gender | string | null): Gender | undefined {
  const fromPronouns = pronounsToGender(pronouns);
  if (fromPronouns) return fromPronouns;

  if (!gender) return undefined;
  const s = String(gender).trim().toUpperCase() as Gender | string;
  if (s === "MALE" || s === "FEMALE" || s === "NON_BINARY") return s as Gender;
  if (s === "TRANS_MALE") return "MALE";
  if (s === "TRANS_FEMALE") return "FEMALE";
  return undefined;
}

// remove artigo inicial em PT (o/a/os/as)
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
    position="absolute"
    top={-6}
    right={0}
    hitSlop={8}
    zIndex={10}
    rounded="$full"
    p="$1.5"
    bg="$transparent"
    accessibilityRole="button"
    accessibilityLabel={
      liked ? t("exploreCard.removeFavorite") : t("exploreCard.addFavorite")
    }
  >
    <Icon as={Heart} size="md" color={liked ? "$rose400" : "$gray300"} fill={liked ? "$rose400" : "transparent"} />
  </Pressable>
);

const NewUserBadge = ({ t }: { t: (key: string) => string }) => (
  <Box
    position="absolute"
    top={0}
    left={4}
    zIndex={15}
    bg="$orange500"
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
  const created = new Date(createdAt).getTime();
  const THIRTY_DAYS = 30 * 24 * 60 * 60 * 1000;
  return Number.isFinite(created) && Date.now() - created < THIRTY_DAYS;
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
  <Avatar size="2xl" position="relative" mb="$1" bg="$background200">
    <AvatarFallbackText size="2xl">{name}</AvatarFallbackText>
    {imageLink ? (
      <AvatarImage source={{ uri: imageLink }} alt={t("exploreCard.profilePhotoAlt", { name })} />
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
    bg="$primaryDefault"
    borderRadius="$full"
    py="$2"
    px="$1"
    mt="$1"
    mb={4}
    w="$full"
    maxWidth={190}
  >
    <HStack alignItems="center" justifyContent="space-between" gap="$4" paddingLeft={12} paddingRight={12}>
      <DimberLogoWhite width={22} height={20} />
      <HStack>
        <Price>{formatCentsToMoney(Number(price))}</Price>
      </HStack>
    </HStack>
  </Box>
);

/* ==================== Componente principal ==================== */

export const ExploreCard = ({
  id,
  icon,
  name,
  tags,
  gender,
  pronouns,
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

  // tokens (se precisar de sombras/cor em style)
  const [_, bg0Hex] = useToken("colors", ["primaryDefault", "background0"]);

  // === prioridade: pronouns (HE/SHE) → gender ===
  const pronounsStr = extractPronounsString(pronouns);
  const hasPronouns = pronounsStr.length > 0;
  const pronounsGender = hasPronouns ? pronounsToGender(pronouns) : undefined;
  const effectiveGender = getEffectiveGender(pronouns, gender);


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
    const safeGender = (effectiveGender ?? "NON_BINARY") as any;
    const out = tags.slice(0, 2).map((tag) =>
      stripLeadingArticle(getLocalizedSubcategoryLabel(tag, safeGender, t))
    );
    if (__DEV__) {
      console.debug("[ExploreCard] tags resolved", {
        id,
        rawTags: tags,
        effectiveGender: safeGender,
        renderedTags: out,
      });
    }
    return out;
  }, [tags, effectiveGender, t]);

  return (
    <Pressable style={style} {...rest}>
      <Card
        variant="ghost"
        p="$2"
        bg="$surface"
        borderColor="$border"
        borderWidth={1}
        rounded={14}
        overflow="hidden"
        position="relative"
      >
        <VStack alignItems="center" mt="$1" gap="$1">
          <Pressable onPress={onPress} px="$2" position="relative">
            <CardAvatar name={name} imageLink={icon} isOnline={isOnline} t={t} />
            {showNewBadge && <NewUserBadge t={t} />}
          </Pressable>

          <RatingLikeButton liked={liked} onPress={handleLike} t={t} />

          <VStack alignItems="center" w="$full">
            <HStack alignItems="center" justifyContent="center" gap="$1" flexWrap="wrap">
              <Pressable onPress={onPress}>
                <ProfileName numberOfLines={1} style={{ maxWidth: 180, lineHeight: 18 }}>
                  {name}
                </ProfileName>
              </Pressable>

              {isVerified && (
                <Icon
                  as={MaterialIcons}
                  name="verified"
                  size="2xs"
                  color="$primaryDefault"
                  style={{ marginTop: 2 }}
                />
              )}
            </HStack>

            <Tag textAlign="center" numberOfLines={1} style={{ maxWidth: 250 }} mb="2">
              {renderedTags.length > 0 ? renderedTags.join(", ") : t("exploreCard.noCategories")}
            </Tag>

            <RatingStars variant="stacked" rating={averageRating} reviewCount={ratingCount} />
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
