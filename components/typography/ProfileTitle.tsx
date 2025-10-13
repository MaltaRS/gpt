import React from "react";
import { Text, type BaseTextProps } from "./Text";

export interface ProfileTitleProps
  extends Omit<BaseTextProps, "role" | "size" | "weight"> {
  variant?: "grid" | "list" | "compact";
  uppercase?: boolean;
}

const sizeByVariant: Record<
  NonNullable<ProfileTitleProps["variant"]>,
  NonNullable<BaseTextProps["size"]>
> = {
  grid: "lg",
  list: "lg",
  compact: "md",
};

export const ProfileTitle: React.FC<ProfileTitleProps> = ({
  variant = "grid",
  uppercase = false,
  children,
  numberOfLines = 1,
  color = "$gray900",
  ...rest
}) => {
  const content =
    uppercase && typeof children === "string" ? children.toUpperCase() : children;

  return (
    <Text
      role="heading"
      size={sizeByVariant[variant]}
      weight="semibold"
      numberOfLines={numberOfLines}
      color={color}
      {...rest}
    >
      {content}
    </Text>
  );
};

export default ProfileTitle;
