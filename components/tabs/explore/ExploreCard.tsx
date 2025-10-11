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

type PronounsLike = "HE" | "SHE" | string | { code?: "HE" | "SHE"; label?: string };

export type ExploreCardProps = {
  id: string;
  icon: string;
  name: string;
  tags: string[];
  gender?: "MALE" | "FEMALE" | "TRANS_MALE" | "TRANS_FEMALE"; // prioriza se não houver pronouns
  pronouns?: "HE" | "SHE" | PronounsLike; // servidor envia HE/She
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

const RatingLikeButton = ({
  liked,
  onPress,
  t,
  shadowColorHex,
}: {
  liked: boolean;
  onPress: () => void;
  t: (key: string) => string;
  shadowColorHex: string;
}) => (
  <Pressable
    onPress={onPress}
    position="absolute"
    top={-4}
    right={1}
    hitSlop={8}
    zIndex={10}
    rounded="$full"
    p="$1.5"
    bg="$background50"
    style={{
      shadowColor: shadowColorHex,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 6,
      elevation: 4,
    }}
    accessibilityRole="button"
    accessibilityLabel={
      liked ? t("exploreCard.removeFavorite") : t("exploreCard.addFavorite")
    }
  >
    <Icon
      as={Heart}
      size="sm"
      color={liked ? "$rose400" : "$gray300"}
      fill={liked ? "$rose400" : "transparent"}
    />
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
  return Date.now() - created < THIRTY_DAYS;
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
  shadowColorHex,
}: {
  price: number | string;
  t: (key: string) => string;
  shadowColorHex: string;
}) => (
  <Box
    bg="$primaryBlue"
    borderRadius="$full"
    py="$2"
    px="$1"
    mt="$1"
    mb={4}
    w="$full"
    maxWidth={190}
    style={{
      shadowColor: shadowColorHex,
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.15,
      shadowRadius: 4,
      elevation: 4,
    }}
  >
    <HStack alignItems="center" justifyContent="space-between" gap="$4" paddingLeft={12} paddingRight={12}>
      <DimberLogoWhite width={22} height={20} />
      <HStack>
        <Price>{formatCentsToMoney(Number(price))}</Price>
      </HStack>
    </HStack>
  </Box>
);

/* ---------------- helpers ---------------- */

// Inferência **estrita**: HE -> MALE; She -> FEMALE (case-insensitive)
function inferGenderFromPronounsStrict(p?: PronounsLike): "MALE" | "FEMALE" | undefined {
  if (!p) return;
  const v = typeof p === "string" ? p : (p.code ?? p.label ?? "");
  const s = v.trim().toLowerCase();
  if (s === "he") return "MALE";
  if (s === "she") return "FEMALE";
  return;
}

// Remove artigo inicial (pt): o, a, os, as
function stripLeadingArticle(label: string): string {
  return label.replace(/^\s*(o|a|os|as)\s+/i, "");
}

/* ---------------- Main component ---------------- */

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

  const [_, bg0Hex, __, bg400Hex] = useToken("colors", [
    "primaryDefault",
    "background0",
    "background300",
    "background400",
  ]);

  // === prioridade: pronouns quando houver; se não houver, usa gender ===
  const hasPronouns =
    pronouns !== null &&
    pronouns !== undefined &&
    String(typeof pronouns === "string" ? pronouns : (pronouns as any).code ?? (pronouns as any).label ?? "")
      .trim() !== "";

  const pronounsGender = hasPronouns ? inferGenderFromPronounsStrict(pronouns) : undefined;
  const effectiveGender = (hasPronouns ? pronounsGender : undefined) ?? gender;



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

  // Localiza + flexiona e **remove artigo** inicial
  const renderedTags = useMemo(() => {
    if (!tags || tags.length === 0) return [];
    const out = tags.slice(0, 2).map((tag) =>
      stripLeadingArticle(
        getLocalizedSubcategoryLabel(tag, effectiveGender as any, t)
      )
    );

    return out;
  }, [tags, effectiveGender, t]);



  return (
    <Pressable style={style} {...rest}>
      <Card
        variant="ghost"
        p="$2"
        bg="$background0"
        borderColor="$background200"
        borderWidth={0.8}
        rounded={14}
        overflow="hidden"
        position="relative"
        style={{
          shadowOffset: { width: 3, height: 3 },
          shadowOpacity: 0.15,
          shadowRadius: 4,
          elevation: 0.5,
        }}
      >
        <VStack alignItems="center" mt="$1" gap="$1">
          <Pressable onPress={onPress} px="$2" position="relative">
            <CardAvatar name={name} imageLink={icon} isOnline={isOnline} t={t} />
            {showNewBadge && <NewUserBadge t={t} />}
          </Pressable>

          <RatingLikeButton liked={liked} onPress={handleLike} t={t} shadowColorHex={bg400Hex} />

          <VStack alignItems="center" w="$full">
            <HStack alignItems="center" justifyContent="center" gap="$1" flexWrap="wrap">
              <Pressable onPress={onPress}>
                <ProfileName numberOfLines={1} style={{ maxWidth: 250 }}>
                  {name}
                </ProfileName>
              </Pressable>

              {isVerified && (
                <Icon
                  as={MaterialIcons}
                  name="verified"
                  size="2xs"
                  color="$primaryBlue"
                  style={{ marginTop: 2 }}
                />
              )}
            </HStack>

            <Tag textAlign="center" numberOfLines={1} style={{ maxWidth: 250 }}>
              {renderedTags.length > 0 ? renderedTags.join(", ") : t("exploreCard.noCategories")}
            </Tag>

            <RatingStars variant="stacked" rating={averageRating} reviewCount={ratingCount} />
          </VStack>
        </VStack>

        <HStack w="$full" justifyContent="center">
          <Pressable onPress={onPress}>
            <PricePill price={price} t={t} shadowColorHex={bg0Hex} />
          </Pressable>
        </HStack>
      </Card>
    </Pressable>
  );
};
