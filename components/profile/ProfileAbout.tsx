import React, { useState } from "react";
import { Pressable } from "react-native";
import { VStack, Text, Box, HStack, Divider } from "@/gluestackComponents";
import { CategoryTag } from "./CategoryTag";
import TitleInfo from "../utils/TitleInfo";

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
      <TitleInfo title="Sobre mim" />

      <Text
        size="sm"
        color="$gray600"
        fontFamily="$Inter_400Regular"
        textAlign="justify"
      >
        {isExpanded ? displayContent : truncatedText}
      </Text>

      <VStack >
        {shouldShowMore && (
          <Pressable onPress={() => setIsExpanded(!isExpanded)}>
            <Text 
              color="$primaryDefault"
              fontFamily="$Inter_400Regular"
              fontSize="$sm"
              lineHeight={14}
            >
              {isExpanded ? "Ver menos" : "Ver mais"}
            </Text>
          </Pressable>
        )}

      
      </VStack>
        <Divider />

      {shouldShowCategories && (
        <VStack gap="$4">
          <TitleInfo title="Categorias" />

          <VStack>
            <HStack flexWrap="wrap">
              {subcategories.map((subcategory, index) => (
                <CategoryTag key={index} name={subcategory} />
              ))}
              {subcategories.length === 0 &&
                interests.map((interest, index) => (
                  <CategoryTag key={`i-${index}`} name={interest} />
                ))}
            </HStack>
          </VStack>

          <Divider />
        </VStack>
      )}
    </VStack>
  );
};
