import React, { useState } from "react";
import { Pressable } from "react-native";
import { VStack, Text, Box, HStack, Divider } from "@/gluestackComponents";
import { CategoryTag } from "./CategoryTag";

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
    <VStack>
      <VStack>
        <HStack mt="$6">
          <Box
            width={4}
            height={20}
            borderRadius={14}
            backgroundColor="#00A8FF"
            marginRight={7}
          />
          <Text
            fontSize={16}
            fontFamily="$Inter_500Medium"
            color="$gray800"
            lineHeight={21}
            fontWeight="$bold"
            letterSpacing={0.5}
          >
            Sobre mim
          </Text>
        </HStack>
      </VStack>

      <VStack width="100%">
        <Text
          fontSize={14}
          color="$gray700"
          fontFamily="$Inter_400Regular"
          textAlign="justify"
          mt="$2"
        >
          {isExpanded ? displayContent : truncatedText}
        </Text>

        {shouldShowMore && (
          <Pressable onPress={() => setIsExpanded(!isExpanded)}>
            <Text
              color="#00a8ff"
              fontFamily="$Inter_400Regular"
              fontSize="$sm"
              lineHeight={20}
              mt="$2"
            >
              {isExpanded ? "Ver menos" : "Ver mais"}
            </Text>
          </Pressable>
        )}

        <Divider bg="#F0F0F0" h={1} my="$4" />
      </VStack>

      {shouldShowCategories && (
        <VStack>
          <HStack>
            <Box
              width={4}
              height={20}
              borderRadius={14}
              backgroundColor="#00A8FF"
              marginRight={7}
            />
            <Text
              fontSize={16}
              fontFamily="$Inter_500Medium"
              color="$gray800"
              lineHeight={21}
              fontWeight="$bold"
              letterSpacing={0.5}
            >
              Categorias
            </Text>
          </HStack>

          <VStack mt="$6">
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

          <Divider bg="#F0F0F0" h={1} my="$4" />
        </VStack>
      )}
    </VStack>
  );
};
