import React from "react";
import { Text, type BaseTextProps } from "./Text";

export interface ConfigTitleProps extends Omit<BaseTextProps, "role"> {
  uppercase?: boolean;
}

export const ConfigTitle: React.FC<ConfigTitleProps> = ({ uppercase = false, children, ...rest }) => {
  const content =
    uppercase && typeof children === "string" ? children.toUpperCase() : children;

  return (
    <Text role="configTitle"  size="lg" {...rest}>
      {content}
    </Text>
  );
};

export default ConfigTitle;
