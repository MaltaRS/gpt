import { useMemo, useState } from "react";
import { Pressable } from "react-native";
import { VStack, HStack, Divider } from "@/gluestackComponents";
import { CategoryTag } from "./CategoryTag";
import { useTranslation } from "react-i18next";
import { Title, Paragraph } from "@/components/typography";
import { getLocalizedSubcategoryLabel } from "@/utils/subcategoryI18n";

/** Mesmo tipo de pronomes usado no ExploreCard */
type Pronouns =
  | string
  | {
      code?:
        | "HE_HIM"
        | "SHE_HER"
        | "THEY_THEM"
        | "ELE_DELE"
        | "ELA_DELA"
        | "ELU_DELU"
        | "TRANS_MALE"
        | "TRANS_FEMALE";
      label?: string;
    };

type ExtendedGender =
  | "MALE"
  | "FEMALE"
  | "TRANS_MALE"
  | "TRANS_FEMALE"
  | "NB_HE"
  | "NB_SHE"
  | "NB_THEY";

interface ProfileAboutProps {
  content: string | null | undefined;
  subcategories?: string[];
  interests?: string[];
  gender?: ExtendedGender;      // <<< agora aceita trans e NB
  pronouns?: Pronouns;          // <<< opcional, para inferir se faltar gender
}

/** Igual ao ExploreCard: infere gênero gramatical a partir de pronomes */
function inferGenderFromPronouns(p?: Pronouns):
  | ExtendedGender
  | undefined {
  if (!p) return;

  const raw = typeof p === "string"
    ? p.toLowerCase().trim()
    : (p.code ?? p.label ?? "").toLowerCase().trim();

  if (raw.includes("trans_male")) return "TRANS_MALE";
  if (raw.includes("trans_female")) return "TRANS_FEMALE";
  if (raw.includes("they") || raw.includes("elu")) return "NB_THEY";
  if (raw.includes("she") || raw.includes("ela")) return "NB_SHE";
  if (raw.includes("he") || raw.includes("ele")) return "NB_HE";

  if (typeof p !== "string" && p.code) {
    if (p.code === "THEY_THEM" || p.code === "ELU_DELU") return "NB_THEY";
    if (p.code === "SHE_HER" || p.code === "ELA_DELA") return "NB_SHE";
    if (p.code === "HE_HIM" || p.code === "ELE_DELE") return "NB_HE";
    if (p.code === "TRANS_MALE") return "TRANS_MALE";
    if (p.code === "TRANS_FEMALE") return "TRANS_FEMALE";
  }
  return;
}

export const ProfileAbout: React.FC<ProfileAboutProps> = ({
  content,
  subcategories = [],
  interests = [],
  gender,
  pronouns,
}) => {
  const { t } = useTranslation();
  const [isExpanded, setIsExpanded] = useState(false);
  const MAX_CHARS = 240;

  const displayContent = content || t("profile.aboutSection.noDescription");
  const shouldShowMore = displayContent.length > MAX_CHARS;
  const truncatedText = shouldShowMore
    ? displayContent.substring(0, MAX_CHARS) + "..."
    : displayContent;

  const shouldShowCategories =
    (subcategories?.length ?? 0) > 0 || (interests?.length ?? 0) > 0;

  /** Gênero efetivo: prioriza prop; caso ausente, infere pelos pronomes */
  const effectiveGender: ExtendedGender | undefined =
    gender ?? inferGenderFromPronouns(pronouns);

  /** Flexiona e localiza as subcategorias com base no gênero efetivo */
  const genderedSubcategories = useMemo(() => {
    return (subcategories || []).map((sc) =>
      getLocalizedSubcategoryLabel(sc, effectiveGender as any, t)
    );
  }, [subcategories, effectiveGender, t]);

  return (
    <VStack gap="$4">
      <Title>{t("profile.aboutSection.title")}</Title>

      <Paragraph size="sm" textAlign="justify">
        {isExpanded ? displayContent : truncatedText}
      </Paragraph>

      {shouldShowMore && (
        <VStack>
          <Pressable onPress={() => setIsExpanded((v) => !v)}>
            <Paragraph color="$primaryDefault" size="sm">
              {isExpanded
                ? t("profile.aboutSection.seeLess")
                : t("profile.aboutSection.seeMore")}
            </Paragraph>
          </Pressable>
        </VStack>
      )}

      <Divider />

      {shouldShowCategories && (
        <VStack gap="$4">
          <Title>{t("profile.aboutSection.categoriesTitle")}</Title>

          <VStack>
            <HStack flexWrap="wrap">
              {genderedSubcategories.map((subcategory, index) => (
                <CategoryTag key={`${subcategory}-${index}`} name={subcategory} />
              ))}
            </HStack>
          </VStack>

          <Divider />
        </VStack>
      )}
    </VStack>
  );
};
