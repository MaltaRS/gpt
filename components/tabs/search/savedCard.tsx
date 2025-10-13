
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
  gender?: "MALE" | "FEMALE" | "TRANS_MALE" | "TRANS_FEMALE" | null;
  pronouns?: "HE" | "SHE" | string | { code?: "HE" | "SHE"; label?: string } | null;
  liked: boolean;
  onLike: (id: string, newLikedState: boolean) => Promise<void>;
  style?: ViewStyle;

  // ✅ NOVO (opcional e retrocompatível)
  ctaLabel?: string;            // texto do botão à direita (ex: "Desbloquear")
  ctaLoading?: boolean;         // mostra estado de carregando no CTA
  onCtaPress?: () => void;      // ação do botão à direita

  [key: string]: any;
};

function inferGenderFromPronounsStrict(
  p?: "HE" | "SHE" | string | { code?: "HE" | "SHE"; label?: string } | null
): "MALE" | "FEMALE" | undefined {
  if (!p) return;
  const v = typeof p === "string" ? p : (p?.code ?? p?.label ?? "");
  const s = v.trim().toLowerCase();
  if (s === "he") return "MALE";
  if (s === "she") return "FEMALE";
  return;
}

function stripLeadingArticle(label: string): string {
  return label.replace(/^\s*(o|a|os|as)\s+/i, "");
}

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
  liked: _initialLiked,
  onLike: _onLike,
  style,

  // ✅ novos props
  ctaLabel,
  ctaLoading,
  onCtaPress,

  ...rest
}: SavedSearchCardProps) => {
  const { t } = useTranslation();

  const hasPronouns =
    pronouns !== null &&
    pronouns !== undefined &&
    String(typeof pronouns === "string" ? pronouns : (pronouns as any).code ?? (pronouns as any).label ?? "")
      .trim() !== "";

  const pronounsGender = hasPronouns ? inferGenderFromPronounsStrict(pronouns ?? undefined) : undefined;
  const effectiveGender = (hasPronouns ? pronounsGender : undefined) ?? gender;

  const renderedTags = useMemo(() => {
    if (!tags || tags.length === 0) return [];
    const out = tags.slice(0, 2).map((tag) =>
      stripLeadingArticle(getLocalizedSubcategoryLabel(tag, effectiveGender as any, t))
    );
    return out;
  }, [tags, effectiveGender, t]);

  // rótulo padrão (retrocompatível)
  const rightLabel = ctaLabel ?? t("savedSearchCard.viewProfile");

return (
  <Pressable {...rest} onPress={onPress} style={style}>
    <HStack gap="$2" justifyContent="center" alignItems="center" pr="$0" pl="1.5" padding="$2">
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

        <VStack justifyContent="space-between" borderBottomWidth="$1" borderColor="$border200" flex={1}>
          <HStack alignItems="center" justifyContent="space-between" mb="$2" gap="$2" flex={1}>
            <VStack gap={2} flex={1}>
              <HStack alignItems="center" >
                <ProfileName size="md" style={{ flexShrink: 1 }} numberOfLines={1} >
                  {name}
                </ProfileName>
                {isChecked && (
                  <Icon
                    as={MaterialIcons}
                    name="verified"
                    size={12}
                    color="$primaryDefault"
                    style={{ marginLeft: 4, marginTop: 6 }}
                  />
                )}
              </HStack>
              <Tag numberOfLines={1}>
                {renderedTags.length > 0
                  ? renderedTags.join(", ")
                  : t("savedSearchCard.noCategories")}
              </Tag>
            </VStack>

            {/* ✅ renderização condicional do botão */}
            {onCtaPress ? (
              <Pressable
                onPress={(e: any) => {
                  // impede que o toque dispare o onPress do card
                  if (e?.stopPropagation) e.stopPropagation();
                  onCtaPress();
                }}
                disabled={Boolean(ctaLoading)}
                accessibilityRole="button"
                hitSlop={8}
              >
                <HStack
                  bg="$primaryDefault"
                  opacity={ctaLoading ? 0.7 : 1}
                  borderRadius="$full"
                  py="$2"
                  px="$4"
                >
                  <Price size="2xs">
                    {ctaLoading ? t("common.loading") : rightLabel}
                  </Price>
                </HStack>
              </Pressable>
            ) : (
              // 🔒 sem onCtaPress: não bloquear o toque do card
              <HStack
                bg="$primaryDefault"
                borderRadius="$full"
                py="$2"
                px="$4"
                // evita capturar o toque; deixa o card navegar
                pointerEvents="none"
              >
                <Price size="2xs">{rightLabel}</Price>
              </HStack>
            )}
          </HStack>
        </VStack>
      </HStack>
    </HStack>
  </Pressable>
);
};