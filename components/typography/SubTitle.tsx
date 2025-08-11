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

interface SubTitleProps
  extends Omit<React.ComponentProps<typeof Text>, "lineHeight"> {
  required?: boolean;
  uppercase?: boolean;
  size?: Size;
}

export const SubTitle: React.FC<SubTitleProps> = ({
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
      fontFamily="$Inter_500Medium"
      bold={bold}
      color="$gray600"
      textTransform={uppercase ? "uppercase" : undefined}
      {...props}
    >
      {children}
      {required ? " *" : ""}
    </Text>
  );
};
