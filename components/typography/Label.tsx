import React from "react";
import { Text, type BaseTextProps } from "./Text";

export interface LabelProps extends Omit<BaseTextProps, "role"> {
  uppercase?: boolean;
}

export const Label: React.FC<LabelProps> = ({ uppercase = false, children, ...rest }) => {
  const content =
    uppercase && typeof children === "string" ? children.toUpperCase() : children;

  return (
    <Text role="label" {...rest}>
      {content}
    </Text>
  );
};

export default Label;
