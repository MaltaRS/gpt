import React from "react";
import { Text, type BaseTextProps } from "./Text";

export type HeadingLevel = 1 | 2 | 3;

export interface HeadingProps extends Omit<BaseTextProps, "size" | "role"> {
  level?: HeadingLevel; // 1: H1, 2: H2, 3: H3
  display?: boolean;    // estilo "hero"
}

const sizeByLevel: Record<HeadingLevel, NonNullable<BaseTextProps["size"]>> = {
  1: "2xl",
  2: "xl",
  3: "lg",
};

export const Heading: React.FC<HeadingProps> = ({
  level = 2,
  display,
  children,
  ...rest
}) => {
  const size = display ? "3xl" : sizeByLevel[level];
  // Se quiser deixar o weight 100% com o Text.tsx, remova a linha abaixo.
  const weight = display ? "bold" : undefined;

  return (
    <Text
      role="heading"
      size={size}
      weight={weight}
      accessibilityRole="header"
      {...rest}
    >
      {children}
    </Text>
  );
};

export default Heading;
