import React from "react";
import type { ViewStyle } from "react-native";
import { VStack, HStack, Pressable, Card, Box } from "@/gluestackComponents";
import { SkeletonBox } from "@/components/ui/SkeletonBox";

export const ExploreCardSkeleton = ({ style }: { style?: ViewStyle }) => {
  return (
    <Pressable style={style}>
      <Card
        variant="ghost"
        p="$2"
        bgColor="$background0"
        borderColor="$border200"
        borderWidth={0.8}
        rounded={14}
        elevation={0}
        overflow="hidden"
        position="relative"
      >
        <VStack alignItems="center" mt="$1" gap="$1">
          {/* Wrapper da área do avatar */}
          <Box px="$2" position="relative" alignItems="center">
            {/* Avatar circular maior + margem embaixo */}
            <SkeletonBox
              width={130}
              height={130}
              borderRadius={999}
              marginBottom={8}
            />

            {/* Like flutuante mais distante do avatar */}
            <SkeletonBox
              width={23}
              height={23}
              borderRadius={999}
              style={{
                position: "absolute",
                top: -6, // desloca mais pra cima
                right: -6, // desloca mais pra direita
              }}
            />
          </Box>

          {/* Bloco central: título, tags, rating */}
          <VStack alignItems="center" w="$full" gap="$1.5">
            {/* Título (nome do perfil) */}
            <HStack alignItems="center" justifyContent="center" gap="$1">
              <SkeletonBox width={120} height={14} borderRadius={4} />
            </HStack>

            {/* Tag (categoria) */}
            <SkeletonBox width={100} height={10} borderRadius={4} />

            {/* RatingStars empilhado */}
            <HStack alignItems="center" justifyContent="center" gap="$1">
              <SkeletonBox width={10} height={10} borderRadius={2} />
              <SkeletonBox width={10} height={10} borderRadius={2} />
              <SkeletonBox width={10} height={10} borderRadius={2} />
              <SkeletonBox width={10} height={10} borderRadius={2} />
              <SkeletonBox width={10} height={10} borderRadius={2} />
            </HStack>
          </VStack>

          {/* Price Pill */}
          <SkeletonBox
            width="100%"
            height={36}
            borderRadius={999}
            style={{ marginTop: 8, marginBottom: 8 }}
          />
        </VStack>
      </Card>
    </Pressable>
  );
};