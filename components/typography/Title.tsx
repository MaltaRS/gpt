import React from "react";
import { Text } from "./Text";

type Size = "sm" | "md" | "lg" | "xl" | "2xl";

const lineHeightMap: Record<Size, NonNullable<React.ComponentProps<typeof Text>["lineHeight"]>> = {
  sm: "sm",
  md: "md",
  lg: "lg",
  xl: "xl",
  "2xl": "2xl",
};

interface TitleProps
  extends Omit<React.ComponentProps<typeof Text>, "lineHeight"> {
  required?: boolean;
  uppercase?: boolean;
  size?: Size;
}

export const Title: React.FC<TitleProps> = ({
  required = false,
  uppercase = false,
  children,
  size = "sm",
  bold = false,
  ...props
}) => {
  return (
    <Text
      size={size}
      lineHeight={lineHeightMap[size]}
      fontFamily="$Inter_600SemiBold"
      bold={bold}
      color="$gray800"
      textTransform={uppercase ? "uppercase" : undefined}
      {...props}
    >
      {children}
      {required ? " *" : ""}
    </Text>
  );
};
