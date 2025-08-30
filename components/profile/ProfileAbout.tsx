import { useState } from "react";

import { Pressable } from "react-native";

import { VStack, HStack, Divider } from "@/gluestackComponents";

import { CategoryTag } from "./CategoryTag";

import { Title, Paragraph } from "@/components/typography";

interface ProfileAboutProps {
    content: string | null | undefined;
    subcategories?: string[];
    interests?: string[];
}

export const ProfileAbout: React.FC<ProfileAboutProps> = ({
    content,
    subcategories = [],
    interests = [],
}) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const MAX_CHARS = 240;

    const displayContent = content || "Sem descrição";
    const shouldShowMore = displayContent.length > MAX_CHARS;
    const truncatedText = shouldShowMore
        ? displayContent.substring(0, MAX_CHARS) + "..."
        : displayContent;

    const shouldShowCategories =
        subcategories.length > 0 || interests.length > 0;

    return (
        <VStack gap="$4">
            <Title>Sobre mim</Title>

            <Paragraph size="sm" textAlign="justify">
                {isExpanded ? displayContent : truncatedText}
            </Paragraph>

            <VStack>
                {shouldShowMore && (
                    <Pressable onPress={() => setIsExpanded(!isExpanded)}>
                        <Paragraph color="$primaryDefault" size="sm">
                            {isExpanded ? "Ver menos" : "Ver mais"}
                        </Paragraph>
                    </Pressable>
                )}
            </VStack>
            <Divider />

            {shouldShowCategories && (
                <VStack gap="$4">
                    <Title>Interesses</Title>

                    <VStack>
                        <HStack flexWrap="wrap">
                            {subcategories.map((subcategory, index) => (
                                <CategoryTag key={index} name={subcategory} />
                            ))}
                            {subcategories.length === 0 &&
                                interests.map((interest, index) => (
                                    <CategoryTag
                                        key={`i-${index}`}
                                        name={interest}
                                    />
                                ))}
                        </HStack>
                    </VStack>

                    <Divider />
                </VStack>
            )}
        </VStack>
    );
};
