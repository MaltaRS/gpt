import React from "react";
import { Text } from "./Text";

type Size = "sm" | "md" | "lg" | "xl" | "2xl"| "3xl";

const sizeMap: Record<Size, NonNullable<React.ComponentProps<typeof Text>["size"]>> = {
  sm: "sm",   // menor
  md: "md",
  lg: "lg",
  xl: "xl",
  "2xl": "2xl",
  "3xl": "3xl",// maior// maior
};

const lineHeightMap: Record<Size, NonNullable<React.ComponentProps<typeof Text>["lineHeight"]>> = {
  sm: "sm",   // menor
  md: "md",
  lg: "lg",
  xl: "xl", 
  "2xl": "2xl",
  "3xl": "3xl",// maior// maior
};

interface HeadingProps
  extends Omit<React.ComponentProps<typeof Text>, "size" | "lineHeight" | "bold"> {
  size?: Size;
  bold?: boolean;
}

export const Heading: React.FC<HeadingProps> = ({
  children,
  size = "sm",
  bold = true,
  ...props
}) => {
  return (
    <Text
      size={sizeMap[size]}
      lineHeight={lineHeightMap[size]}
      fontFamily="$Inter_400Regular"
      bold={bold}
      color="$gray900"
      {...props}
    >
      {children}
    </Text>
  );
};
