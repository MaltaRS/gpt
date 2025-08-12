import React from "react";
import { Text, type BaseTextProps } from "./Text";

export interface ParagraphProps extends Omit<BaseTextProps, "role"> {
  muted?: boolean; // cor mais suave para texto auxiliar
}

export const Paragraph: React.FC<ParagraphProps> = ({ muted, children, ...rest }) => {
  return (
    <Text role="paragraph" size="md" weight="regular" color={muted ? "$gray700" : undefined} {...rest}>
      {children}
    </Text>
  );
};

export default Paragraph;