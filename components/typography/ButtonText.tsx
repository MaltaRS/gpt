import React from "react";
import { Text, type BaseTextProps } from "./Text";

export type ButtonKind = "primary" | "secondary" | "ghost" | "danger";

export interface ButtonTextProps extends Omit<BaseTextProps, "role"> {
  kind?: ButtonKind;
  size?: BaseTextProps["size"]; // permite sm para botões menores
  uppercase?: boolean;
}

const colorByKind: Record<ButtonKind, string> = {
  primary: "$gray900",
  secondary: "$gray900",
  ghost: "$gray900",
  danger: "$gray900",
};

export const ButtonText: React.FC<ButtonTextProps> = ({
  kind = "primary",
  size = "md",
  uppercase,
  children,
  ...rest
}) => {
  return (
    <Text role="button" size={size} weight="semibold" color={colorByKind[kind]} {...rest}>
      {uppercase ? String(children).toUpperCase() : children}
    </Text>
  );
};

export default ButtonText;
