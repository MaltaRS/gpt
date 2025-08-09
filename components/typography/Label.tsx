import React from "react";
import { Text } from "./Text";

interface LabelProps extends React.ComponentProps<typeof Text> {
  required?: boolean;
  uppercase?: boolean;
}

export const Label: React.FC<LabelProps> = ({
  required = false,
  uppercase = true,
  children,
  size = "sm",
  lineHeight = "md",
  bold = false,
  ...props
}) => {
  return (
    <Text
      size={size}
      lineHeight={lineHeight}
      bold={bold}
      color="$text600"
      {...(uppercase ? { textTransform: "uppercase" as any, letterSpacing: "$sm" as any } : {})}
      {...props}
    >
      {children}
      {required ? " *" : null}
    </Text>
  );
};