import React from "react";
import { Text, type BaseTextProps } from "./Text";

export interface ParagraphProps extends Omit<BaseTextProps, "role"> {
  muted?: boolean; // cor mais suave para texto auxiliar
}

export const Paragraph: React.FC<ParagraphProps> = ({
  muted = false,
  color,
  children,
  ...rest
}) => {
  // se o caller já passou color, respeitamos; senão, muted usa $textSecondary
  const finalColor = color ?? (muted ? "$textSecondary" : undefined);

  return (
    <Text role="paragraph" color={finalColor} {...rest}>
      {children}
    </Text>
  );
};

export default Paragraph;
