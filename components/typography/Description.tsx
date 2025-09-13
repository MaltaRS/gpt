import React from "react";
import { Text, type BaseTextProps } from "./Text";

export interface DescriptionProps extends Omit<BaseTextProps, "role"> {
  muted?: boolean; // cor mais suave para texto auxiliar
}

export const Description: React.FC<DescriptionProps> = ({ muted, children, ...rest }) => {
  return (
    <Text role="description" size="sm" weight="regular" color={muted ? "$gray500" : undefined} {...rest}>
      {children}
    </Text>
  );
};

export default Description;