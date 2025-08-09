import React from "react";
import { Text } from "./Text";

interface CaptionProps extends React.ComponentProps<typeof Text> {
  uppercase?: boolean;
}

export const Caption: React.FC<CaptionProps> = ({
  uppercase = false,
  children,
  size = "xs",
  lineHeight = "sm",
  ...props
}) => {
  return (
    <Text
      size={size}
      lineHeight={lineHeight}
      {...(uppercase ? { textTransform: "uppercase" as any, letterSpacing: "$sm" as any } : {})}
      color="$text500"
      {...props}
    >
      {children}
    </Text>
  );
};