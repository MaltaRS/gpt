import React, { memo, useMemo } from "react";
import { View } from "react-native";
import Svg, { Path, Defs, ClipPath, Rect, G } from "react-native-svg";
import {HStack, VStack, useToken} from "@/gluestackComponents";
import { Caption, Paragraph, Label, Heading } from "@/components/typography";
import { Colors } from "@/constants/Colors";
import { useTranslation } from "react-i18next";


export type RatingStarsProps = {
  rating?: number;            // 0–5 (aceita decimais)
  reviewCount?: number;       // opcional
  showCount?: boolean;        // mostra (N avaliações)
  variant?: "inline" | "stacked"; // inline: estrelas e texto na mesma linha; stacked: texto embaixo
  size?: "xs" | "sm" | "md";   // controla tamanho das estrelas e do Caption
  starColor?: string;         // cor da parte preenchida
  emptyColor?: string;        // cor da parte vazia
  gap?: string;               // espaçamento entre itens (ex.: "$1")
};

const starPxBySize: Record<NonNullable<RatingStarsProps["size"]>, number> = {
  xs: 10,
  sm: 12,
  md: 14,
};

const captionSizeBySize: Record<NonNullable<RatingStarsProps["size"]>, "2xs" | "xs"> = {
  xs: "2xs",
  sm: "2xs",
  md: "xs",
};

const StarIcon = ({ filled, half, size = 12, idSuffix = "" }: { filled: boolean; half: boolean; size?: number; idSuffix?: string }) => {
  const clipId = `halfClip-${idSuffix}`;

  if (half) {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Defs>
          <ClipPath id={clipId}>
            <Rect x="0" y="0" width="12" height="24" />
          </ClipPath>
        </Defs>
        <Path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" fill="$gray200" />
        <G clipPath={`url(#${clipId})`}>
          <Path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" fill="$yellow400" />
        </G>
      </Svg>
    );
  }

  if (filled) {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" fill="$yellow400" />
      </Svg>
    );
  }

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" fill="$gray200" />
    </Svg>
  );
};

export const RatingStars: React.FC<RatingStarsProps> = memo(({ rating, reviewCount, showCount = true, variant = "inline", size = "xs", starColor = "$yellow400", emptyColor = "$gray200", gap = "$1", }) => {
  const valid = typeof rating === "number" && !isNaN(rating) ? rating : 0;
  const clipPrefix = useMemo(() => Math.random().toString(36).slice(2), []);
  const px = starPxBySize[size];
  const capSize = captionSizeBySize[size];
  const { t } = useTranslation();

  const stars = [] as React.ReactNode[];
  for (let i = 0; i < 5; i++) {
    const starValue = i + 1;
    const filled = valid >= starValue;
    const half = !filled && valid >= i + 0.5;
    stars.push(
      <View key={i} style={{ width: px, height: px }}>
        {/* trocamos preenchimento via cores por props, mantendo defaults */}
        <StarIcon filled={filled} half={half} size={px} idSuffix={`${clipPrefix}-${i}`} />
      </View>
    );
  }

  if (variant === "stacked") {
    return (
      <VStack alignItems="center" >
        <HStack gap={gap}>{stars}</HStack>
        {showCount && (
          <HStack alignItems="center" gap={gap} justifyContent="center" mt="$0">
            <Label size={capSize} weight="semibold" color="$gray900">
              {valid ? valid.toFixed(1) : "-"}
            </Label>
            {typeof reviewCount === "number" && (
              <Paragraph size={capSize} color="$gray600" numberOfLines={1}>
                  ({reviewCount} {reviewCount === 0 ? t("rating.singleReview") : reviewCount === 1 ? t("rating.singleReview") : t("rating.multipleReviews")})
              </Paragraph>
            )}
          </HStack>
        )}
      </VStack>
    );
  }

  return (
    <HStack alignItems="center" gap={gap}>
      <HStack gap={gap}>{stars}</HStack>
      {showCount && (
        <HStack alignItems="center" gap={gap} justifyContent="center">
          <Heading size={capSize} weight="bold" color="$gray900" numberOfLines={1}>
            {valid ? valid.toFixed(1) : "-"}
          </Heading>
          {typeof reviewCount === "number" && (
            <Paragraph size={capSize} color="$gray600" numberOfLines={1}>
              ({reviewCount} {reviewCount === 0 ? t("rating.singleReview") : reviewCount === 1 ? t("rating.singleReview") : t("rating.multipleReviews")})
            </Paragraph>
          )}
        </HStack>
      )}
    </HStack>
  );
});

export default RatingStars;