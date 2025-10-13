import React from "react";
import { Text as GText } from "@/gluestackComponents";

export type TSize = "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";

const sizeMap: Record<TSize, TSize> = {
  "2xs": "2xs",
  xs: "xs",
  sm: "sm",
  md: "md",
  lg: "lg",
  xl: "xl",
  "2xl": "2xl",
  "3xl": "3xl",
};

const lineHeightMap: Record<TSize, TSize> = {
  "2xs": "2xs",
  xs: "xs",
  sm: "sm",
  md: "md",
  lg: "lg",
  xl: "xl",
  "2xl": "2xl",
  "3xl": "3xl",
};

export type TRole =
  | "heading"
  | "body"
  | "label"
  | "caption"
  | "button"
  | "title"
  | "configTitle"
  | "paragraph"
  | "tag"
  | "tabText"
  | "price"
  | "subTitle"
  | "description";

export type TWeight = "regular" | "medium" | "light" | "semibold" | "bold";

const fontByWeight: Record<TWeight, string> = {
  light: "$Inter_300Light",
  regular: "$Inter_400Regular",
  medium: "$Inter_500Medium",
  semibold: "$Inter_600SemiBold",
  bold: "$Inter_700Bold",
};

// defaults por role
const defaultSizeByRole: Partial<Record<TRole, TSize>> = {
  body: "md",
  paragraph: "md",
  label: "sm",
  caption: "xs",
  button: "md",
  title: "lg",
  subTitle: "md",
  configTitle: "lg",
  tag: "xs",
  tabText: "sm",     
  description: "sm",
};

const defaultWeightByRole: Partial<Record<TRole, TWeight>> = {
  heading: "bold",
  title: "semibold",
  subTitle: "medium",
  configTitle: "regular",
  label: "medium",
  button: "semibold",
  tabText: "medium",  
  price: "semibold",
  body: "regular",
  paragraph: "regular",
  caption: "regular",
  tag: "regular",
  description: "regular",
};

const defaultColorByRole: Partial<Record<TRole, string>> = {
  heading: "$textPrimary",
  body: "$textPrimary",
  paragraph: "$textPrimary",
  label: "$textPrimary",
  caption: "$text500",
  button: "$textPrimary",
  title: "$titleColor",
  subTitle: "$textSecondary",
  configTitle: "$textPrimary",
  tag: "$textPrimary",
  tabText: "$textPrimary",
  price: "$white",
  description: "$textSecondary",
};

export interface BaseTextProps
  extends Omit<
    React.ComponentProps<typeof GText>,
    "size" | "lineHeight" | "bold" | "fontFamily"
  > {
  size?: TSize;
  lineHeight?: TSize;
  weight?: TWeight;
  bold?: boolean; // atalho para weight bold
  role?: TRole;
  color?: string; // preferir tokens tipo "$text600"
}

export const Text: React.FC<BaseTextProps> = ({
  size = "md",
  lineHeight,
  weight,
  bold,
  role = "body",
  color,
  children,
  className,
  ...rest
}) => {
  // prioridade de weight: bold -> weight explícito -> default por role -> regular
  const resolvedWeight: TWeight =
    bold ? "bold" : (weight ?? defaultWeightByRole[role] ?? "regular");

  const fontFamily = fontByWeight[resolvedWeight];

  // Prioridade de size: role -> sizeMap -> size -> "md"
  const finalSize: TSize =
    (defaultSizeByRole[role] as TSize | undefined) ??
    sizeMap[size] ??
    size ??
    "md";

  const finalLineHeight: TSize = lineHeight
    ? lineHeightMap[lineHeight]
    : lineHeightMap[finalSize];

  const finalColor = color ?? defaultColorByRole[role] ?? "$text900";

  return (
    <GText
      fontSize={`$${finalSize}`}
      lineHeight={`$${finalLineHeight}`}
      fontFamily={fontFamily}
      color={finalColor}
      className={className}
      {...rest}
    >
      {children}
    </GText>
  );
};

export default Text;
