
import React from "react";
import { Text, type BaseTextProps } from "./Text";

export interface ProfileNameProps
  extends Omit<BaseTextProps, "role" | "weight"> {
  variant?: "grid" | "list" | "compact";
  uppercase?: boolean;
}

const sizeByVariant: Record<NonNullable<ProfileNameProps["variant"]>, NonNullable<BaseTextProps["size"]>> = {
  grid: "sm",
  list: "sm",
  compact: "xs",
};

export const ProfileName: React.FC<ProfileNameProps> = ({
  variant = "grid",
  uppercase = false,
  numberOfLines = 1,
  color = "$background800",
  size,
  children,
  ...rest
}) => {
  const content = uppercase && typeof children === "string" ? children.toUpperCase() : children;
  return (
    <Text
      // sem role => cai no padrão "body"
      size={size ?? sizeByVariant[variant]}
      weight="semibold"
      numberOfLines={numberOfLines}
      color={color}
      {...rest}
    >
      {content}
    </Text>
  );
};

export default ProfileName;