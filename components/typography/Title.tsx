import React from "react";
import { Text, type BaseTextProps } from "./Text";

export interface TitleProps extends Omit<BaseTextProps, "role"> {
  uppercase?: boolean;
}

export const Title: React.FC<TitleProps> = ({ uppercase = false, children, ...rest }) => {
  const content =
    uppercase && typeof children === "string" ? children.toUpperCase() : children;

  return (
    <Text role="title"  size="lg"{...rest}>
      {content}
    </Text>
  );
};

export default Title;
