import React from "react";
import { Text, type BaseTextProps } from "./Text";

export interface ProfileNameProps
  extends Omit<BaseTextProps, "role" | "weight"> {
  variant?: "grid" | "list" | "compact";
  uppercase?: boolean;
}

const sizeByVariant: Record<
  NonNullable<ProfileNameProps["variant"]>,
  NonNullable<BaseTextProps["size"]>
> = {
  grid: "sm",
  list: "sm",
  compact: "xs",
};

export const ProfileName: React.FC<ProfileNameProps> = ({
  variant = "grid",
  uppercase = false,
  numberOfLines = 1,
  color = "$textPrimary",
  size,
  children,
  ...rest
}) => {
  const content =
    uppercase && typeof children === "string" ? children.toUpperCase() : children;

  return (
    <Text
      role="heading"                         // sem default de size → respeita o size abaixo
      size={size ?? sizeByVariant[variant]}  // controla tamanho por variante
      weight="semibold"                      // só aqui (não muda o default global)
      numberOfLines={numberOfLines}
      color={color}
      {...rest}
    >
      {content}
    </Text>
  );
};

export default ProfileName;
