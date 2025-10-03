import { useState, useMemo } from "react";
import { Pressable } from "react-native";
import { VStack, HStack, Divider } from "@/gluestackComponents";
import { CategoryTag } from "./CategoryTag";
import { useTranslation } from "react-i18next";
import { Title, Paragraph } from "@/components/typography";
import { getGenderedName } from "@/utils/genderUtils";

interface ProfileAboutProps {
  content: string | null | undefined;
  subcategories?: string[];
  interests?: string[];
  /** NOVO: gênero do perfil para flexionar as subcategorias (sem artigo) */
  gender?: "MALE" | "FEMALE";
}

export const ProfileAbout: React.FC<ProfileAboutProps> = ({
  content,
  subcategories = [],
  interests = [],
  gender,
}) => {
  const { t } = useTranslation();
  const [isExpanded, setIsExpanded] = useState(false);
  const MAX_CHARS = 240;

  const displayContent = content || t("profile.aboutSection.noDescription");
  const shouldShowMore = displayContent.length > MAX_CHARS;
  const truncatedText = shouldShowMore
    ? displayContent.substring(0, MAX_CHARS) + "..."
    : displayContent;

  const shouldShowCategories = (subcategories?.length ?? 0) > 0 || (interests?.length ?? 0) > 0;

  // Flexiona as subcategorias sem artigo (retrocompatível se não houver gender)
  const renderedSubcategories = useMemo(() => {
    if (!subcategories || subcategories.length === 0) return [];
    if (!gender) return subcategories;
    return subcategories.map((s) => getGenderedName(s, gender));
  }, [subcategories, gender]);

  return (
    <VStack gap="$4">
      <Title>{t("profile.aboutSection.title")}</Title>

      <Paragraph size="sm" textAlign="justify">
        {isExpanded ? displayContent : truncatedText}
      </Paragraph>

      <VStack>
        {shouldShowMore && (
          <Pressable onPress={() => setIsExpanded(!isExpanded)}>
            <Paragraph color="$primaryDefault" size="sm">
              {isExpanded ? t("profile.aboutSection.seeLess") : t("profile.aboutSection.seeMore")}
            </Paragraph>
          </Pressable>
        )}
      </VStack>

      <Divider />

      {shouldShowCategories && (
        <VStack gap="$4">
          <Title>{t("profile.aboutSection.categoriesTitle")}</Title>

          <VStack>
            <HStack flexWrap="wrap">
              {renderedSubcategories.map((subcategory, index) => (
                <CategoryTag key={index} name={subcategory} />
              ))}
            </HStack>
          </VStack>

          <Divider />
        </VStack>
      )}
    </VStack>
  );
};
