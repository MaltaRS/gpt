import { useState, useMemo } from "react";
import type { ViewStyle } from "react-native";
import { Heart } from "lucide-react-native";
import { useQueryClient } from "@tanstack/react-query";
import { Colors } from "@/constants/Colors";
import { ProfileName, Tag, Caption, Price } from "@/components/typography";
import RatingStars from "@/components/ui/RatingStars";
import { useTranslation } from "react-i18next";
import { getLocalizedSubcategoryLabel } from "@/utils/subcategoryI18n";
import DimberLogoWhite from "@/assets/icons/dimberLogoWhite.svg";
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
  Badge,
  BadgeText,
} from "@/gluestackComponents";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { formatCentsToMoney } from "@/utils/money";
// @ts-expect-error - png icons are not typed
import DimberLogo from "@/assets/icons/icon.png";

// >>> importa a função que flexiona sem artigo
import { getGenderedName } from "@/utils/genderUtils";

/** NOVO: tipo flexível para pronouns vindos do servidor */
type Pronouns =
  | string
  | {
      /** códigos comuns que podem vir da API */
      code?:
        | "HE_HIM"
        | "SHE_HER"
        | "THEY_THEM"
        | "ELE_DELE"
        | "ELA_DELA"
        | "ELU_DELU"
        | "TRANS_MALE"
        | "TRANS_FEMALE";
      /** rótulo já pronto para exibir (se a API mandar) */
      label?: string;
    };

export type ExploreCardProps = {
  id: string;
  icon: string;
  name: string;
  tags: string[];
  gender?: "MALE" | "FEMALE" | "TRANS_MALE" | "TRANS_FEMALE" | "NB_HE" | "NB_SHE" | "NB_THEY"; // aceita todos, se já vier
  pronouns?: Pronouns;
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
}: {
  liked: boolean;
  onPress: () => void;
  t: (key: string) => string;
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
    bgColor="$background50"
    shadowColor="$background400"
    shadowOffset={{ width: 0, height: 2 }}
    shadowOpacity={0.15}
    shadowRadius={6}
    elevation={4}
    accessibilityRole="button"
    accessibilityLabel={
      liked ? t("exploreCard.removeFavorite") : t("exploreCard.addFavorite")
    }
  >
    <Heart size={15} color={liked ? "#ea5f82" : "#D1D5DB"} fill={liked ? "#ea5f82" : "none"} />
  </Pressable>
);

const NewUserBadge = ({ t }: { t: (key: string) => string }) => (
  <Box
    position="absolute"
    top={0}
    left={4}
    zIndex={15}
    bgColor="$orange500"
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
  <Avatar size="2xl" position="relative" mb="$1" bgColor="$background200">
    <AvatarFallbackText size="2xl">{name}</AvatarFallbackText>
    {imageLink ? (
      <AvatarImage source={{ uri: imageLink }} alt={t("exploreCard.profilePhotoAlt", { name })} />
    ) : null}
    {isOnline && <AvatarBadge />}
  </Avatar>
);

const PricePill = ({ price, t }: { price: number | string; t: (key: string) => string }) => (
  <Box
    bgColor="$primaryDefault"
    borderRadius="$full"
    py="$2"
    px="$1"
    mt="$1"
    mb={4}
    w="$full"
    maxWidth={190}
    shadowColor="$background0"
    shadowOffset={{ width: 0, height: 3 }}
    shadowOpacity={0.15}
    shadowRadius={4}
    elevation={4}
  >
    <HStack alignItems="center" justifyContent="space-between" gap="$4" paddingLeft={12} paddingRight={12}>
      <DimberLogoWhite width={22} height={20} marginBottom={-2} />
      <HStack>
        <Price>{formatCentsToMoney(Number(price))}</Price>
      </HStack>
    </HStack>
  </Box>
);

/** NOVO: normaliza a string de pronomes para algo exibível */
function normalizePronounsLabel(p?: Pronouns): string | undefined {
  if (!p) return;
  if (typeof p === "string") return p.trim();

  if (p.label && p.label.trim()) return p.label.trim();

  switch (p.code) {
    case "HE_HIM":
    case "ELE_DELE":
      return "he/him";
    case "SHE_HER":
    case "ELA_DELA":
      return "she/her";
    case "THEY_THEM":
    case "ELU_DELU":
      return "they/them";
    case "TRANS_MALE":
      return "trans (he/him)";
    case "TRANS_FEMALE":
      return "trans (she/her)";
    default:
      return undefined;
  }
}

/** NOVO: deduz gênero gramatical a partir dos pronomes, se `gender` não vier */
function inferGenderFromPronouns(p?: Pronouns):
  | "MALE"
  | "FEMALE"
  | "NB_HE"
  | "NB_SHE"
  | "NB_THEY"
  | "TRANS_MALE"
  | "TRANS_FEMALE"
  | undefined {
  if (!p) return;

  const raw = typeof p === "string" ? p.toLowerCase().trim() : (p.code ?? p.label ?? "").toLowerCase().trim();

  // checa códigos comuns / labels
  if (raw.includes("he") || raw.includes("ele")) return "NB_HE";
  if (raw.includes("she") || raw.includes("ela")) return "NB_SHE";
  if (raw.includes("they") || raw.includes("elu")) return "NB_THEY";
  if (raw.includes("trans_male")) return "TRANS_MALE";
  if (raw.includes("trans_female")) return "TRANS_FEMALE";

  // fallbacks por code
  if (typeof p !== "string" && p.code) {
    if (p.code === "HE_HIM") return "NB_HE";
    if (p.code === "SHE_HER") return "NB_SHE";
    if (p.code === "THEY_THEM") return "NB_THEY";
    if (p.code === "TRANS_MALE") return "TRANS_MALE";
    if (p.code === "TRANS_FEMALE") return "TRANS_FEMALE";
    if (p.code === "ELE_DELE") return "NB_HE";
    if (p.code === "ELA_DELA") return "NB_SHE";
    if (p.code === "ELU_DELU") return "NB_THEY";
  }

  return;
}

export const ExploreCard = ({
  id,
  icon,
  name,
  tags,
  gender,
  pronouns, // NOVO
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

  /** NOVO: log controlado para inspecionar o payload de pronomes */



  /** NOVO: gênero efetivo (prioriza prop `gender`; senão tenta inferir pelos pronomes) */
  const effectiveGender =
    gender ?? inferGenderFromPronouns(pronouns);

  const pronounsLabel = normalizePronounsLabel(pronouns);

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
    // mostramos no máx 2
    return tags.slice(0, 2).map((tagSlugOrName) =>
      getLocalizedSubcategoryLabel(tagSlugOrName, effectiveGender as any, t)
    );
  }, [tags, effectiveGender, t]);

  return (
    <Pressable style={style} {...rest}>
      <Card
        variant="ghost"
        p="$2"
        bgColor="$background0"
        borderColor="$background300"
        borderWidth={0.8}
        rounded={14}
        shadowColor="$background300"
        shadowOffset={{ width: 0, height: 3 }}
        shadowOpacity={0.15}
        shadowRadius={6}
        elevation={5}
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
                <ProfileName numberOfLines={1} style={{ maxWidth: 250 }}>
                  {name}
                </ProfileName>
              </Pressable>
              {isVerified && (
                <MaterialIcons
                  name="verified"
                  size={12}
                  color={Colors.primaryDefault}
                  style={{ marginTop: 2 }}
                />
              )}

              {/* NOVO: badge de pronomes (se vier do servidor) */}
              {pronounsLabel ? (
                <Badge
                  rounded="$full"
                  variant="outline"
                  borderColor="$gray300"
                  bgColor="$gray50"
                  px="$2"
                  py="$0.5"
                  alignSelf="center"
                >
                  <BadgeText size="xs">{pronounsLabel}</BadgeText>
                </Badge>
              ) : null}
            </HStack>

            <Tag textAlign="center" numberOfLines={1} style={{ maxWidth: 250 }}>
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
