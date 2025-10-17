import type { ViewStyle } from "react-native";
import { useMemo } from "react";
import { Tag, ProfileName, Price } from "@/components/typography";
import {
  HStack,
  Avatar,
  AvatarFallbackText,
  AvatarImage,
  VStack,
  Pressable,
  Icon,
} from "@/gluestackComponents";
import { MaterialIcons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { getLocalizedSubcategoryLabel } from "@/utils/subcategoryI18n";

/* ==================== Tipos ==================== */
type Gender = "MALE" | "FEMALE" | "TRANS_MALE" | "TRANS_FEMALE" | "NON_BINARY";
type PronounsLike = string | { code?: string; label?: string } | null | undefined;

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
  gender?: Gender | string | null;
  pronouns?: "HE" | "SHE" | string | { code?: "HE" | "SHE"; label?: string } | null;
  liked: boolean;
  onLike: (id: string, newLikedState: boolean) => Promise<void>;
  style?: ViewStyle;
  [key: string]: any;
};

/* ==================== Helpers (pronouns + texto) ==================== */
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
function pronounsToGender(p: PronounsLike): Gender | undefined {
  const s = extractPronounsString(p).toLowerCase();
  if (s === "he") return "MALE";
  if (s === "she") return "FEMALE";
  return undefined;
}
function getEffectiveGender(
  pronouns: PronounsLike,
  gender?: Gender | string | null
): Gender | undefined {
  const fromPronouns = pronounsToGender(pronouns);
  if (fromPronouns) return fromPronouns;

  if (!gender) return undefined;
  const s = String(gender).trim().toUpperCase();
  if (s === "MALE" || s === "FEMALE" || s === "NON_BINARY") return s as Gender;
  if (s === "TRANS_MALE") return "MALE";
  if (s === "TRANS_FEMALE") return "FEMALE";
  return undefined;
}
// Remove artigo inicial em PT: o, a, os, as
function stripLeadingArticle(label: string): string {
  return label.replace(/^\s*(o|a|os|as)\s+/i, "");
}

/* ==================== Componente ==================== */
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
  gender,
  pronouns,
  onPress,
  liked: initialLiked,
  onLike,
  style,
  ...rest
}: SavedSearchCardProps) => {
  const { t } = useTranslation();

  // === prioridade: pronouns (HE/SHE) → gender ===
  const pronounsStr = extractPronounsString(pronouns);
  const hasPronouns = pronounsStr.length > 0;
  const pronounsGender = hasPronouns ? pronounsToGender(pronouns) : undefined;
  const effectiveGender = getEffectiveGender(pronouns, gender);



  const renderedTags = useMemo(() => {
    if (!tags || tags.length === 0) return [];
    const safeGender = (effectiveGender ?? "NON_BINARY") as any;
    const out = tags.slice(0, 2).map((tagName) =>
      stripLeadingArticle(getLocalizedSubcategoryLabel(tagName, safeGender, t))
    );
    if (__DEV__) {
      console.debug("[SavedSearchCard] tags resolved", {
        id,
        rawTags: tags,
        effectiveGender: safeGender,
        renderedTags: out,
      });
    }
    return out;
  }, [tags, effectiveGender, t]);

  return (
    <Pressable {...rest} onPress={onPress} style={style}>
      <HStack
        gap="$2"
        justifyContent="center"
        alignItems="center"
        pr="$0"
        pl="$1.5"
        padding="$2"
      >
        <HStack gap="$3" alignItems="center" flex={1}>
          <Avatar size="xl">
            <AvatarFallbackText>{name}</AvatarFallbackText>
            {icon && (
              <AvatarImage
                source={{ uri: icon }}
                alt={t("savedSearchCard.profilePhotoAlt", { name })}
              />
            )}
          </Avatar>

          <VStack
            justifyContent="space-between"
            borderBottomWidth="$1"
            borderColor="$gray100"
            flex={1}
          >
            <HStack
              alignItems="center"
              justifyContent="space-between"
              mb="$2"
              gap="$2"
              flex={1}
            >
              <VStack gap={2} flex={1}>
                <HStack alignItems="center">
                  <ProfileName
                    size="md"
                    style={{ flexShrink: 1 }}
                    numberOfLines={1}
                  >
                    {name}
                  </ProfileName>
                  {isChecked && (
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
                    : t("savedSearchCard.noCategories")}
                </Tag>
              </VStack>

              <HStack bg="$primaryDefault" borderRadius="$full" py="$2" px="$4">
                <Price variant="list">{t("savedSearchCard.viewProfile")}</Price>
              </HStack>
            </HStack>
          </VStack>
        </HStack>
      </HStack>
    </Pressable>
  );
};
