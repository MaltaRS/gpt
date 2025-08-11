
import React from "react";
import { Text, type BaseTextProps } from "./Text";

export interface CaptionProps extends Omit<BaseTextProps, "role"> {}

export const Caption: React.FC<CaptionProps> = ({ children, ...rest }) => {
  return (
    <Text role="caption" size="xs" weight="semibold" {...rest}>
      {children}
    </Text>
  );
};

export default Caption;