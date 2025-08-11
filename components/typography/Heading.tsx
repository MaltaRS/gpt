
import React from "react";
import { Text, type BaseTextProps } from "./Text";

export type HeadingLevel = 1 | 2 | 3;

export interface HeadingProps extends Omit<BaseTextProps, "size" | "role"> {
  level?: HeadingLevel; // 1: H1, 2: H2, 3: H3
  display?: boolean;     // opcional para telas hero
}

export const Heading: React.FC<HeadingProps> = ({
  level = 2,
  display,
  children,
  ...rest
}) => {
  let size: BaseTextProps["size"] = "xl";
  let weight: BaseTextProps["weight"] = "bold";

  if (display) {
    size = "3xl";
    weight = "bold";
  } else {
    if (level === 1) size = "2xl";
    if (level === 2) size = "xl";
    if (level === 3) size = "lg";
  }

  return (
    <Text role="heading" size={size} weight={weight} {...rest}>
      {children}
    </Text>
  );
};

export default Heading;