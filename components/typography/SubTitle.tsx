import React from "react";
import { Text, type BaseTextProps } from "./Text";

export interface SubTitleProps extends Omit<BaseTextProps, "role"> {
  uppercase?: boolean;
}

export const SubTitle: React.FC<SubTitleProps> = ({
  uppercase = false,
  children,
  ...rest
}) => {
  const content =
    uppercase && typeof children === "string"
      ? children.toUpperCase()
      : children;

  return (
    <Text role="subTitle" weight="regular" {...rest}>
      {content}
    </Text>
  );
};

export default SubTitle;
