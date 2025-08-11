import React from "react";
import { Text, type BaseTextProps } from "./Text";

export interface LabelProps extends Omit<BaseTextProps, "role"> {
  uppercase?: boolean;
}

export const Label: React.FC<LabelProps> = ({ uppercase, children, ...rest }) => {
  return (
    <Text role="label" size="sm" weight="semibold" {...rest}>
      {uppercase ? String(children).toUpperCase() : children}
    </Text>
  );
};

export default Label;