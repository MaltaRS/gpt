import { useState } from "react";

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

    const shouldShowCategories =
        subcategories.length > 0 || interests.length > 0;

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
                            {subcategories.map((subcategory, index) => (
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
