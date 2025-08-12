import React from "react";
import { Text, type BaseTextProps } from "./Text";

export interface TitleProps extends Omit<BaseTextProps, "role"> {
  uppercase?: boolean;
}

export const Title: React.FC<TitleProps> = ({ uppercase, children, ...rest }) => {
  return (
    <Text role="title" size="lg" weight="semibold"  {...rest}>
      {uppercase ? String(children).toUpperCase() : children}
    </Text>
  );
};

export default Title;