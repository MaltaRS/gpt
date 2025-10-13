import React from "react";
import { Text, type BaseTextProps } from "./Text";

export interface PriceProps extends Omit<BaseTextProps, "role" | "weight"> {
  variant?: "grid" | "list" | "compact";
  uppercase?: boolean;
}

const sizeByVariant: Record<
  NonNullable<PriceProps["variant"]>,
  NonNullable<BaseTextProps["size"]>
> = {
  grid: "md",
  list: "sm",
  compact: "2xs",
};

export const Price: React.FC<PriceProps> = ({
  variant = "grid",
  uppercase = false,
  numberOfLines = 1,
  color = "$white",
  size,
  textAlign = "center",
  children,
  ...rest
}) => {
  const content =
    uppercase && typeof children === "string"
      ? children.toUpperCase()
      : children;

  return (
    <Text
      role="price" // sem default no Text → respeita o size abaixo
      size={size ?? sizeByVariant[variant]}
      weight="semibold"
      numberOfLines={numberOfLines}
      textAlign={textAlign}
      color={color}
      {...rest}
    >
      {content}
    </Text>
  );
};

export default Price;
