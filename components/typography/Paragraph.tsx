import React from "react";
import { Text } from "./Text";

type Size = "sm" |"md" | "lg" | "xl" | "2xl";
type Align = "left" | "center" | "right" | "justify";

const sizeMap: Record<Size, NonNullable<React.ComponentProps<typeof Text>["size"]>> = {
  sm: "sm",  
  md: "md",       // menor para leitura
  lg: "lg",
  xl: "xl",
  "2xl": "2xl",   // maior parágrafo
};

const lineHeightMap: Record<Size, NonNullable<React.ComponentProps<typeof Text>["lineHeight"]>> = {
  sm: "sm", 
  md: "md",
  lg: "lg",
  xl: "xl",
  "2xl": "2xl",
};

interface ParagraphProps
  extends Omit<React.ComponentProps<typeof Text>, "size" | "lineHeight" | "bold" | "textAlign"> {
  size?: Size;
  bold?: boolean;
  muted?: boolean; // texto com cor mais fraca
  align?: Align;
}

export const Paragraph: React.FC<ParagraphProps> = ({
  children,
  size = "md",
  bold = false,
  muted = false,
  align = "left",
  ...props
}) => {
  return (
    <Text
      size={sizeMap[size]}
      lineHeight={lineHeightMap[size]}
      fontFamily="$Inter_400Regular"
      color={muted ? "$gray500" : "$gray700"}
      letterSpacing= "$sm"
      textAlign={align}
      bold={bold}
      {...props}
    >
      {children}
    </Text>
  );
};
