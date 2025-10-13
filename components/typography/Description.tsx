import React from "react";
import { Text, type BaseTextProps } from "./Text";

export interface DescriptionProps extends Omit<BaseTextProps, "role"> {
  muted?: boolean; // cor mais suave para texto auxiliar
}

export const Description: React.FC<DescriptionProps> = ({
  muted = false,
  color,
  children,
  ...rest
}) => {
  const finalColor = color ?? (muted ? "$textSecondary" : undefined);

  return (
    <Text role="description" color={finalColor} {...rest}>
      {children}
    </Text>
  );
};

export default Description;
